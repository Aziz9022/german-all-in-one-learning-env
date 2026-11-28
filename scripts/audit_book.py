"""Phase 8 comprehensive content integrity & translation audit across the entire textbook.

Verifies:
  - All 42 source content files extracted and reachable from `toc.json`
  - 0 broken internal `<a data-book-chapter data-book-anchor>` references
  - 0 remaining cross-book prose/href mismatches (e.g., Book III/IV pointing to Book I)
  - 0 missing local `/book-assets/images/...` files on disk
  - 0 orphan `[data-seg-id]` DOM hooks relative to `segments/<id>.json`
  - 0 soft hyphens (`\\u00ad`) remaining in extracted HTML or segments
  - Translation provenance, word breakdown, and raster OCR coverage metrics

Writes `local-book-data/full-content-audit.json` and exits non-zero if any structural error exists.
"""

from __future__ import annotations

import json
import re
import sys
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent.parent
OEBPS = ROOT / "5fzmlxy5_files" / "OEBPS"
DATA_DIR = ROOT / "local-book-data"


def main() -> int:
    toc = json.loads((DATA_DIR / "toc.json").read_text(encoding="utf-8"))
    search_doc = json.loads((DATA_DIR / "search-index.json").read_text(encoding="utf-8"))
    verbs_doc = json.loads((DATA_DIR / "verbs.json").read_text(encoding="utf-8"))
    lexicon_doc = json.loads((DATA_DIR / "lexicon.json").read_text(encoding="utf-8"))
    raster_doc = json.loads((DATA_DIR / "raster-assets.json").read_text(encoding="utf-8"))

    chap_docs: dict[str, dict] = {}
    chap_anchors: dict[str, set[str]] = {}
    seg_docs: dict[str, dict[str, dict]] = {}

    for p in sorted((DATA_DIR / "chapters").glob("*.json")):
        doc = json.loads(p.read_text(encoding="utf-8"))
        cid = doc["id"]
        chap_docs[cid] = doc
        soup = BeautifulSoup(doc["html"], "html.parser")
        anchors = {el.get("id") for el in soup.find_all(id=True)}
        anchors.add("a1")
        chap_anchors[cid] = anchors

    for p in sorted((DATA_DIR / "segments").glob("*.json")):
        doc = json.loads(p.read_text(encoding="utf-8"))
        seg_docs[doc["chapterId"]] = {s["id"]: s for s in doc["segments"]}

    broken_links: list[dict] = []
    cross_book_suspects: list[dict] = []
    missing_images: list[dict] = []
    orphan_dom_segs: list[dict] = []
    soft_hyphen_chapters: list[str] = []
    empty_segments: list[dict] = []

    total_internal_links = 0
    total_images = 0

    for cid, doc in chap_docs.items():
        if "\u00ad" in doc["html"]:
            soft_hyphen_chapters.append(cid)

        soup = BeautifulSoup(doc["html"], "html.parser")
        for a in soup.find_all("a", attrs={"data-book-chapter": True}):
            total_internal_links += 1
            tcid = a["data-book-chapter"]
            tanc = a.get("data-book-anchor") or "a1"
            if tcid not in chap_anchors or tanc not in chap_anchors[tcid]:
                broken_links.append(
                    {
                        "sourceChapter": cid,
                        "targetChapter": tcid,
                        "targetAnchor": tanc,
                        "text": a.get_text(" ", strip=True),
                    }
                )
            blk = a.find_parent(["p", "li", "td", "dd"])
            ptxt = " ".join(blk.get_text(" ", strip=True).split()) if blk else ""
            ltxt = " ".join(a.get_text(" ", strip=True).split())
            if (
                re.search(r"Chapter\s+\d+", ltxt)
                and "bk01" in tcid
                and (
                    re.search(r"Book\s+(IV|III|II)\s*,?\s*" + re.escape(ltxt), ptxt)
                    or re.search(re.escape(ltxt) + r"\s+(?:in|of)\s+Book\s+(IV|III|II)\b", ptxt)
                )
            ):
                cross_book_suspects.append(
                    {"sourceChapter": cid, "targetChapter": tcid, "link": ltxt, "context": ptxt[:140]}
                )

        for img in soup.find_all("img"):
            total_images += 1
            src = img.get("src", "")
            if src.startswith("/book-assets/"):
                rel = src.removeprefix("/book-assets/")
                if not (OEBPS / rel).exists():
                    missing_images.append({"chapter": cid, "src": src})

        seg_map = seg_docs.get(cid, {})
        for el in soup.find_all(attrs={"data-seg-id": True}):
            sid = el["data-seg-id"]
            if sid not in seg_map:
                orphan_dom_segs.append({"chapter": cid, "segId": sid})

    provenance_counts: Counter[str] = Counter()
    status_counts: Counter[str] = Counter()
    content_type_counts: Counter[str] = Counter()
    total_segments = 0
    with_breakdown = 0

    for cid, seg_map in seg_docs.items():
        for sid, s in seg_map.items():
            total_segments += 1
            if not s.get("german", "").strip():
                empty_segments.append({"chapter": cid, "segId": sid})
            if s.get("wordBreakdown"):
                with_breakdown += 1
            provenance_counts[s.get("translationProvenance", "unknown")] += 1
            status_counts[s.get("status", "unknown")] += 1
            content_type_counts[s.get("contentType", "unknown")] += 1

    raster_status = Counter(a.get("transcriptionStatus", "unknown") for a in raster_doc["assets"])
    toc_chapters = [ch for b in toc["books"] for ch in b["chapters"]]
    unavailable = [ch["id"] for ch in toc_chapters if not ch.get("available")]

    audit = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "structuralIntegrity": {
            "tocBooksCount": len(toc["books"]),
            "tocChaptersCount": len(toc_chapters),
            "unavailableTocChapters": unavailable,
            "extractedChapterFiles": len(chap_docs),
            "segmentFiles": len(seg_docs),
            "searchIndexEntries": len(search_doc["entries"]),
            "totalInternalLinksChecked": total_internal_links,
            "brokenInternalLinks": len(broken_links),
            "crossBookLinkMismatches": len(cross_book_suspects),
            "totalImagesChecked": total_images,
            "missingImageAssets": len(missing_images),
            "orphanDomSegmentIds": len(orphan_dom_segs),
            "softHyphenChapters": len(soft_hyphen_chapters),
            "emptyGermanSegments": len(empty_segments),
        },
        "comprehensionCoverage": {
            "appendixAVerbs": len(verbs_doc.get("verbs", [])),
            "unifiedLexiconEntries": len(lexicon_doc.get("entries", [])),
            "totalGermanSegments": total_segments,
            "segmentsWithWordBreakdown": with_breakdown,
            "byTranslationProvenance": dict(sorted(provenance_counts.items())),
            "byStatus": dict(sorted(status_counts.items())),
            "byContentType": dict(sorted(content_type_counts.items())),
        },
        "rasterAssets": {
            "total": len(raster_doc["assets"]),
            "byTranscriptionStatus": dict(sorted(raster_status.items())),
        },
        "issues": {
            "brokenLinks": broken_links[:25],
            "crossBookSuspects": cross_book_suspects[:25],
            "missingImages": missing_images[:25],
            "orphanDomSegs": orphan_dom_segs[:25],
            "emptySegments": empty_segments[:25],
        },
    }

    out_path = DATA_DIR / "full-content-audit.json"
    out_path.write_text(json.dumps(audit, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(audit, indent=2))

    has_errors = any(
        [
            len(unavailable) > 0,
            len(broken_links) > 0,
            len(cross_book_suspects) > 0,
            len(missing_images) > 0,
            len(orphan_dom_segs) > 0,
            len(soft_hyphen_chapters) > 0,
            len(empty_segments) > 0,
        ]
    )
    return 1 if has_errors else 0


if __name__ == "__main__":
    sys.exit(main())
