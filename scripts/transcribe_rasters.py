"""Phase 8 OCR transcription pipeline for rasterized tables (-tb*.png) and Words to Know (-un*.png).

Uses Windows built-in `Windows.Media.Ocr` (de-DE) after compositing RGBA transparency
onto white and inverting dark chalkboards, then:
  1. Updates `local-book-data/raster-assets.json` with `ocrText`, `ocrLines`, and
     `transcriptionStatus: "ocr_draft"` (`needsReview: true`).
  2. Appends transcribed raster table/chalkboard text into the matching section entry of
     `local-book-data/search-index.json` so vocabulary inside images becomes searchable.
"""

from __future__ import annotations

import json
import shutil
import subprocess
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
IMAGES_DIR = ROOT / "5fzmlxy5_files" / "OEBPS" / "images"
DATA_DIR = ROOT / "local-book-data"
RASTER_PATH = DATA_DIR / "raster-assets.json"
SEARCH_PATH = DATA_DIR / "search-index.json"
OCR_PS1 = ROOT / "scripts" / "ocr_rasters.ps1"


def main() -> None:
    raster_doc = json.loads(RASTER_PATH.read_text(encoding="utf-8"))
    assets = raster_doc["assets"]

    tmp_dir = DATA_DIR / "_tmp_ocr"
    raw_out = DATA_DIR / "_tmp_ocr_raw.json"
    if tmp_dir.exists():
        shutil.rmtree(tmp_dir)
    tmp_dir.mkdir(parents=True, exist_ok=True)

    try:
        unique_files = sorted({a["fileName"] for a in assets})
        for name in unique_files:
            src_path = IMAGES_DIR / name
            if not src_path.exists():
                continue
            im = Image.open(src_path).convert("RGBA")
            bg = Image.new("RGB", im.size, (255, 255, 255))
            bg.paste(im, mask=im.split()[3])
            gray = bg.convert("L")
            mean_l = sum(gray.getdata()) / max(1, gray.width * gray.height)
            if mean_l < 110:
                bg = ImageOps.invert(bg)
            bg = bg.resize((bg.width * 2, bg.height * 2), Image.Resampling.BICUBIC)
            bg.save(tmp_dir / name)

        subprocess.run(
            [
                "powershell",
                "-NoProfile",
                "-ExecutionPolicy",
                "Bypass",
                "-File",
                str(OCR_PS1),
                "-ImagesDir",
                str(tmp_dir),
                "-ManifestPath",
                str(RASTER_PATH),
                "-OutJson",
                str(raw_out),
            ],
            check=True,
        )

        # PowerShell writes UTF-8 with BOM on Windows PowerShell 5.1
        ocr_payload = json.loads(raw_out.read_text(encoding="utf-8-sig"))
        by_file = {item["fileName"]: item for item in ocr_payload["items"]}

        ocr_draft_count = 0
        no_text_count = 0
        section_extra_text: dict[tuple[str, str], list[str]] = {}

        for asset in assets:
            ocr_item = by_file.get(asset["fileName"])
            lines = ocr_item.get("lines", []) if ocr_item else []
            text = (ocr_item.get("text", "") if ocr_item else "").strip()
            asset["ocrLines"] = lines
            asset["ocrText"] = text
            asset["ocrEngine"] = ocr_payload.get("engine", "Windows.Media.Ocr (de-DE)")
            if text:
                asset["transcriptionStatus"] = "ocr_draft"
                asset["needsReview"] = True
                ocr_draft_count += 1
                key = (asset["chapterId"], asset["sectionAnchor"])
                section_extra_text.setdefault(key, []).append(" ".join(lines))
            else:
                asset["transcriptionStatus"] = "no_text"
                asset["needsReview"] = False
                no_text_count += 1

        raster_doc["ocrSummary"] = {
            "total": len(assets),
            "ocrDraft": ocr_draft_count,
            "noText": no_text_count,
            "engine": ocr_payload.get("engine", "Windows.Media.Ocr (de-DE)"),
        }
        RASTER_PATH.write_text(
            json.dumps(raster_doc, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )

        # Enrich search-index.json with OCR draft text (non-destructively append once)
        if SEARCH_PATH.exists():
            search_doc = json.loads(SEARCH_PATH.read_text(encoding="utf-8"))
            by_key: dict[tuple[str, str], dict] = {}
            by_chapter: dict[str, list[dict]] = {}
            for entry in search_doc["entries"]:
                by_key[(entry["chapterId"], entry["anchor"])] = entry
                by_chapter.setdefault(entry["chapterId"], []).append(entry)

            enriched_sections = 0
            marker = " [Table/Figure OCR]: "
            for (cid, anchor), chunks in section_extra_text.items():
                entry = by_key.get((cid, anchor))
                if not entry and by_chapter.get(cid):
                    entry = by_chapter[cid][0]
                if entry:
                    base_text = entry["text"].split(marker)[0]
                    entry["text"] = f"{base_text}{marker}" + " | ".join(chunks)
                    enriched_sections += 1

            SEARCH_PATH.write_text(
                json.dumps(search_doc, ensure_ascii=False),
                encoding="utf-8",
            )
        else:
            enriched_sections = 0

        print(
            json.dumps(
                {
                    "rasterTotal": len(assets),
                    "ocrDraft": ocr_draft_count,
                    "noText": no_text_count,
                    "searchSectionsEnriched": enriched_sections,
                },
                indent=2,
            )
        )
    finally:
        if tmp_dir.exists():
            shutil.rmtree(tmp_dir, ignore_errors=True)
        if raw_out.exists():
            raw_out.unlink(missing_ok=True)


if __name__ == "__main__":
    main()
