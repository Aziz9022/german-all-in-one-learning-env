"""Resumable full-textbook extraction pipeline for German All-in-One For Dummies.

Parses `5fzmlxy5_files/OEBPS/` into `.gitignore`d `local-book-data/`:
  - `toc.json`                Authoritative Book -> Chapter -> Section tree
  - `chapters/<id>.json`      Normalized, link-resolved chapter HTML + section metadata
  - `segments/<id>.json`      Structured German segments (with textbook translations where present)
  - `search-index.json`       Compact full-book search index across all chapters & appendices
  - `raster-assets.json`      Inventory of `-tb*.png`, `-un*.png`, and `IFC_*.png` raster tables/boxes
  - `processing-manifest.json` Resumable file-level checkpoint manifest
  - `audit-report.json`       Factual extraction & translation provenance audit

Usage:
  python scripts/extract_book.py              # Resumable full extraction
  python scripts/extract_book.py --force      # Re-extract all files
  python scripts/extract_book.py --sample     # Extract only the 5 Phase 2 sample chapters
  python scripts/extract_book.py --file 07_9781118491409-bk01ch03.html
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from bs4 import BeautifulSoup, Tag
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OEBPS = ROOT / "5fzmlxy5_files" / "OEBPS"
IMAGES_DIR = OEBPS / "images"
OUT_DIR = ROOT / "local-book-data"
CHAPTERS_DIR = OUT_DIR / "chapters"
SEGMENTS_DIR = OUT_DIR / "segments"
MANIFEST_PATH = OUT_DIR / "processing-manifest.json"

SAMPLE_FILES = {
    "03_9781118491409-intro.html",
    "05_9781118491409-bk01ch01.html",
    "07_9781118491409-bk01ch03.html",
    "20_9781118491409-bk03ch01.html",
    "21_9781118491409-bk03ch02.html",
}

BOOK_FILE_PREFIX = {
    "I": "bk01",
    "II": "bk02",
    "III": "bk03",
    "IV": "bk04",
    "V": "bapp",
}

# Bolded English labels in the textbook that are NOT German vocabulary
ENGLISH_BOLD_STOPWORDS = {
    "note", "note:", "hint", "hint:", "tip", "tip:", "remember", "remember:",
    "warning", "warning:", "table", "chapter", "book", "track", "bonus track",
    "part", "appendix", "example", "examples", "present", "simple past",
    "past participle", "auxiliary verb", "present subjunctive", "imperative",
    "present-tense stem", "present-tense vowel change", "trademarks",
    "trademarks:", "talkin' the talk", "talkin’ the talk", "words to know",
    "fun & games", "in this chapter", "contents at a glance", "answer key",
    "key:", "english", "german", "singular", "plural", "masculine", "feminine",
    "neuter", "nominative", "accusative", "dative", "genitive", "infinitive",
    "wendy foster", "paulina christensen", "anne fox", "john wiley & sons, inc.",
    "publish", "senior project editor:", "acquisitions editor:", "copy editor:",
    "assistant editor:", "editorial program coordinator:", "technical editors:",
    "vertical websites:", "editorial manager:", "editorial assistants:",
    "cover photo:", "project coordinator:", "layout and graphics:",
    "proofreaders:", "indexer:", "kathleen nebenhaus,", "david palmer,",
    "kristin ferguson-wagstaffe,", "andy cummings,", "debbie stailey,",
    "publishing and editorial for consumer dummies",
    "publishing for technology dummies", "composition services",
    "table of contents", "about this book", "conventions used in this book",
    "foolish assumptions", "how this book is organized", "icons used in this book",
    "where to go from here", "customer care", "how to use the cd", "track listing",
    "boldface", "talkin' the talk dialogues", "talkin’ the talk dialogues",
    "words to know blackboards", "fun & games activities",
    "present tense and simple past tense of weak regular verbs",
    "simple past tense of weak irregular verbs and strong verbs",
    "regular verbs (no stem change in the simple past)",
    "simple past (1st/3rd-person singular)",
}

GERMAN_HINT_WORDS = {
    "der", "die", "das", "ein", "eine", "einen", "einem", "einer", "eines",
    "ich", "du", "er", "sie", "es", "wir", "ihr", "und", "oder", "aber",
    "nicht", "kein", "keine", "ist", "sind", "bin", "bist", "haben", "sein",
    "werden", "mit", "von", "zu", "auf", "in", "an", "für", "über", "unter",
    "guten", "hallo", "danke", "bitte", "wie", "was", "wer", "wo", "wann", "warum",
}


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def file_to_id(filename: str) -> str:
    return Path(filename).stem


def classify_image(src: str) -> str:
    name = Path(src).name
    if name in ("arrow.png", "check.png") or (
        "_fmt.png" in name
        and name.startswith(("tip", "remember", "culturalwisdom", "playthis", "pt_webextra"))
    ):
        return "icon"
    if "-tb" in name:
        return "table"
    return "figure"


def clean_text_nodes(soup: BeautifulSoup) -> None:
    """Remove Calibre soft hyphens that break word search and copy-paste."""
    for text_node in soup.find_all(string=True):
        if "\u00ad" in text_node:
            text_node.replace_with(text_node.replace("\u00ad", ""))


def parse_toc(available_files: set[str]) -> dict[str, Any]:
    """Parse `OEBPS/toc.xhtml` into the authoritative Book -> Chapter -> Section tree."""
    toc_path = OEBPS / "toc.xhtml"
    soup = BeautifulSoup(toc_path.read_text(encoding="utf-8"), "html.parser")
    story = soup.find("div", class_="story")
    if not story:
        raise RuntimeError("Could not find <div class='story'> in toc.xhtml")

    books: list[dict[str, Any]] = []
    front_book: dict[str, Any] = {
        "id": "front-matter",
        "title": "Front Matter & Introduction",
        "file": "01_9781118491409-ffirs.html",
        "chapters": [
            {
                "id": "01_9781118491409-ffirs",
                "file": "01_9781118491409-ffirs.html",
                "title": "Title Page & Front Matter",
                "available": "01_9781118491409-ffirs.html" in available_files,
                "sections": [],
            }
        ],
    }
    books.append(front_book)

    current_book: dict[str, Any] = front_book
    current_chapter: dict[str, Any] | None = None
    current_h1: dict[str, Any] | None = None

    for p in story.find_all(["p", "div"], recursive=False):
        cls = p.get("class", [])
        a = p.find("a", href=True)
        if not a:
            continue
        href = a["href"]
        file_part, _, anchor = href.partition("#")
        title = " ".join(a.get_text(" ", strip=True).split())
        chapter_id = file_to_id(file_part)

        if "toc-part" in cls:
            if file_part == "03_9781118491409-intro.html":
                current_chapter = {
                    "id": chapter_id,
                    "file": file_part,
                    "title": title,
                    "available": file_part in available_files,
                    "sections": [
                        {
                            "id": f"{chapter_id}#{anchor or 'a1'}",
                            "anchor": anchor or "a1",
                            "title": title,
                            "level": 1,
                        }
                    ],
                }
                front_book["chapters"].append(current_chapter)
                current_book = front_book
                current_h1 = None
            else:
                current_book = {
                    "id": chapter_id,
                    "title": title,
                    "file": file_part,
                    "chapters": [
                        {
                            "id": chapter_id,
                            "file": file_part,
                            "title": f"{title} — Overview",
                            "available": file_part in available_files,
                            "sections": [],
                        }
                    ],
                }
                books.append(current_book)
                current_chapter = None
                current_h1 = None
        elif "toc-chap" in cls:
            current_chapter = {
                "id": chapter_id,
                "file": file_part,
                "title": title,
                "available": file_part in available_files,
                "sections": [],
            }
            current_book["chapters"].append(current_chapter)
            current_h1 = None
        elif "toc-head" in cls and current_chapter is not None:
            sec = {
                "id": f"{chapter_id}#{anchor}" if anchor else chapter_id,
                "anchor": anchor or "a1",
                "title": title,
                "level": 1,
            }
            current_chapter["sections"].append(sec)
            current_h1 = sec
        elif "toc-head1" in cls and current_chapter is not None:
            sec = {
                "id": f"{chapter_id}#{anchor}" if anchor else chapter_id,
                "anchor": anchor or "a1",
                "title": title,
                "level": 2,
                "parentAnchor": current_h1["anchor"] if current_h1 else None,
            }
            current_chapter["sections"].append(sec)
        elif "story" in cls:
            if books[-1]["id"] != "back-matter":
                books.append(
                    {
                        "id": "back-matter",
                        "title": "Additional Resources",
                        "file": file_part,
                        "chapters": [],
                    }
                )
            books[-1]["chapters"].append(
                {
                    "id": chapter_id,
                    "file": file_part,
                    "title": title,
                    "available": file_part in available_files,
                    "sections": [],
                }
            )

    available_ids: list[str] = []
    for b in books:
        for ch in b["chapters"]:
            if ch["available"]:
                available_ids.append(ch["id"])

    return {
        "bookTitle": "German All-in-One For Dummies",
        "books": books,
        "availableChapters": available_ids,
        "sampleChapters": sorted(file_to_id(f) for f in SAMPLE_FILES),
    }


def resolve_cross_book_href(a_tag: Tag, current_file: str, all_files: list[str]) -> str:
    """Fix publisher cross-book chapter links if surrounding prose specifies another Book."""
    href = a_tag.get("href", "")
    if href.startswith(("http://", "https://", "mailto:")):
        return href
    if href.startswith("#"):
        return f"{current_file}{href}"

    file_part, _, frag = href.partition("#")
    block_parent = a_tag.find_parent(["p", "li", "td", "dd"])
    parent_text = (
        " ".join(block_parent.get_text(" ", strip=True).split())
        if block_parent
        else (" ".join(a_tag.parent.get_text(" ", strip=True).split()) if a_tag.parent else "")
    )
    link_text = " ".join(a_tag.get_text(" ", strip=True).split())

    m_ch = re.search(r"Chapter\s+(\d+)", link_text)
    if m_ch:
        ch_num = int(m_ch.group(1))
        m_bk_before = re.search(
            r"Book\s+(IV|III|II|I)\s*,?\s*" + re.escape(link_text), parent_text
        )
        m_bk_after = re.search(
            re.escape(link_text) + r"\s+(?:in|of)\s+Book\s+(IV|III|II|I)", parent_text
        )
        m_bk_multi = re.search(
            r"Book\s+(IV|III|II|I)\s*,\s*Chapters?\s+[^.]*?\b" + str(ch_num) + r"\b",
            parent_text,
        )
        m_bk = m_bk_before or m_bk_after or m_bk_multi
        if m_bk:
            bk_prefix = BOOK_FILE_PREFIX[m_bk.group(1)]
            target_suffix = f"-{bk_prefix}ch{ch_num:02d}.html"
            for candidate in all_files:
                if candidate.endswith(target_suffix) and candidate != file_part:
                    file_part = candidate
                    frag = "a1"
                    break

    return f"{file_part}#{frag}" if frag else file_part


def is_likely_german_bold(text: str, filename: str) -> bool:
    """Filter out bolded English structural labels while preserving German words/phrases."""
    clean = " ".join(text.split()).strip()
    if not clean or len(clean) < 2:
        return False
    lower = clean.lower().rstrip(".,!?:;")
    if lower in ENGLISH_BOLD_STOPWORDS or clean.lower() in ENGLISH_BOLD_STOPWORDS:
        return False
    if re.match(r"^(track|table|chapter|book|appendix|part|bonus track)\s+\d+", lower):
        return False
    if re.match(r"^[\d\s\-–—.,:/()]+$", clean):
        return False
    if "bapp05" in filename or "ffirs" in filename or "add.xhtml" in filename:
        # Only count clear German expressions in front/back matter
        return any(ch in clean for ch in "äöüßÄÖÜ") or any(
            w in lower.split() for w in ("viel", "spaß", "willkommen", "deutsch", "straße")
        )
    return True


def extract_inline_gloss(span: Tag) -> tuple[str | None, str | None]:
    """Look immediately after a German span for `(phonetic)` and `(translation)` siblings."""
    phonetic: str | None = None
    translation: str | None = None

    # Walk immediate following siblings inside the same parent paragraph
    sib = span.next_sibling
    captured_parts: list[str] = []
    steps = 0
    while sib is not None and steps < 8:
        if isinstance(sib, Tag) and "zcheltbold" in (sib.get("class") or []):
            break
        txt = sib.get_text(" ", strip=True) if isinstance(sib, Tag) else str(sib)
        captured_parts.append(txt)
        joined = " ".join(captured_parts)
        # Stop at sentence-ending period outside parens
        if ". " in joined and "(" not in joined:
            break
        sib = sib.next_sibling
        steps += 1

    tail = " ".join(" ".join(captured_parts).split())
    parens = re.findall(r"\(([^()]{1,140})\)", tail)
    if parens:
        # Filter out gender markers like (m), (f), (n), (sing), (pl)
        meaningful = [p.strip() for p in parens if p.strip().lower() not in {"m", "f", "n", "pl", "sing", "inf", "form"}]
        if len(meaningful) >= 2:
            phonetic = meaningful[0]
            translation = meaningful[1]
        elif len(meaningful) == 1:
            # Determine if single paren is English translation or phonetic guide
            candidate = meaningful[0]
            if any(marker in candidate for marker in ("ê", "â", "H", "ooh", "ey", "ts", "-")) and " " not in candidate:
                phonetic = candidate
            else:
                translation = candidate
    return phonetic, translation


def extract_segments_from_story(
    inner_story: Tag,
    filename: str,
    book_id: str,
    chapter_id: str,
    sections_meta: list[dict[str, Any]],
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Extract structured German segments and raster asset records from chapter body."""
    segments: list[dict[str, Any]] = []
    rasters: list[dict[str, Any]] = []
    anchor_set = {s["anchor"] for s in sections_meta}
    current_anchor = "a1"
    seg_counter = 0

    def next_id() -> str:
        nonlocal seg_counter
        seg_counter += 1
        return f"{chapter_id}#{current_anchor}:seg-{seg_counter:04d}"

    # Iterate through all block elements in document order
    blocks = inner_story.find_all(["p", "table"], recursive=False)
    in_answer_key = False
    i = 0
    while i < len(blocks):
        el = blocks[i]
        el_id = el.get("id")
        if el_id and el_id in anchor_set:
            current_anchor = el_id

        classes = el.get("class", [])
        if "bapp04" in filename and "heading1" in classes:
            if "answer key" in el.get_text(" ", strip=True).lower():
                in_answer_key = True

        # 1. Raster images (-tb*, -un*, IFC_*)
        for img in el.find_all("img"):
            src = img.get("src", "")
            img_name = Path(src).name
            if "-tb" in img_name or "-un" in img_name or img_name.startswith("IFC_"):
                img_path = IMAGES_DIR / img_name
                w, h = 0, 0
                if img_path.exists():
                    try:
                        with Image.open(img_path) as im:
                            w, h = im.size
                    except Exception:
                        pass
                rasters.append(
                    {
                        "id": f"{chapter_id}:{img_name}",
                        "fileName": img_name,
                        "src": f"/book-assets/images/{img_name}",
                        "kind": "table" if "-tb" in img_name else "chalkboard_or_figure",
                        "bookId": book_id,
                        "chapterId": chapter_id,
                        "sectionAnchor": current_anchor,
                        "width": w,
                        "height": h,
                        "alt": img.get("alt", ""),
                        "transcriptionStatus": "pending",
                    }
                )

        # 2. Talkin' the Talk dialogue turns
        if "talkin-the-talk-normal" in classes:
            speaker_txt = el.get_text(" ", strip=True)
            if speaker_txt.endswith(":") and i + 3 < len(blocks):
                de_el = blocks[i + 1]
                ph_el = blocks[i + 2]
                en_el = blocks[i + 3]
                de_span = de_el.find(class_="zfrutigerbold")
                de_text = " ".join(de_span.get_text(" ", strip=True).split()) if de_span else ""
                if de_span and de_text:
                    seg_id = next_id()
                    de_el["data-seg-id"] = seg_id
                    de_el["data-seg-type"] = "dialogue_line"
                    segments.append(
                        {
                            "id": seg_id,
                            "german": de_text,
                            "speaker": speaker_txt.rstrip(":"),
                            "contentType": "dialogue_line",
                            "bookId": book_id,
                            "chapterId": chapter_id,
                            "sectionAnchor": current_anchor,
                            "sourceFile": filename,
                            "sourceLocation": f"block:{i + 1}",
                            "phoneticGuide": " ".join(ph_el.get_text(" ", strip=True).split()),
                            "textbookTranslation": " ".join(en_el.get_text(" ", strip=True).split()),
                            "translationProvenance": "textbook",
                            "wordBreakdown": [],
                            "grammarRefs": [],
                            "status": "extracted",
                            "needsReview": False,
                        }
                    )
                    i += 4
                    continue

        # 3. Appendix B & C Mini-Dictionary entries
        if "mini-dict-normal" in classes:
            raw_txt = " ".join(el.get_text(" ", strip=True).split())
            bold_spans = el.find_all(class_="zcheltbold")
            seg_id = next_id()
            el["data-seg-id"] = seg_id
            el["data-seg-type"] = "dictionary_entry"

            if "bapp02" in filename and bold_spans:
                german_term = " ".join(bold_spans[0].get_text(" ", strip=True).split())
                # Meaning follows colon
                _, _, gloss = raw_txt.partition(":")
                segments.append(
                    {
                        "id": seg_id,
                        "german": german_term,
                        "contentType": "dictionary_entry",
                        "bookId": book_id,
                        "chapterId": chapter_id,
                        "sectionAnchor": current_anchor,
                        "sourceFile": filename,
                        "sourceLocation": f"block:{i}",
                        "phoneticGuide": None,
                        "textbookTranslation": gloss.strip() or None,
                        "translationProvenance": "textbook" if gloss.strip() else "none",
                        "wordBreakdown": [],
                        "grammarRefs": [],
                        "status": "extracted",
                        "needsReview": not bool(gloss.strip()),
                    }
                )
            elif "bapp03" in filename and bold_spans:
                eng_head, _, _ = raw_txt.partition(":")
                german_term = " ".join(
                    b.get_text(" ", strip=True) for b in bold_spans
                ).strip()
                segments.append(
                    {
                        "id": seg_id,
                        "german": german_term,
                        "contentType": "dictionary_entry",
                        "bookId": book_id,
                        "chapterId": chapter_id,
                        "sectionAnchor": current_anchor,
                        "sourceFile": filename,
                        "sourceLocation": f"block:{i}",
                        "phoneticGuide": None,
                        "textbookTranslation": eng_head.strip() or None,
                        "translationProvenance": "textbook" if eng_head.strip() else "none",
                        "wordBreakdown": [],
                        "grammarRefs": [],
                        "status": "extracted",
                        "needsReview": not bool(eng_head.strip()),
                    }
                )
            i += 1
            continue

        # 4. Native HTML Tables (Books III-IV, Appendix A & D)
        if el.name == "table":
            for r_idx, tr in enumerate(el.find_all("tr")):
                if r_idx == 0:
                    continue  # skip header row
                for c_idx, td in enumerate(tr.find_all(["td", "th"])):
                    bolds = td.find_all(class_=["zfrutigerbold", "zcheltbold"])
                    for b in bolds:
                        g_txt = " ".join(b.get_text(" ", strip=True).split())
                        if not is_likely_german_bold(g_txt, filename):
                            continue
                        seg_id = next_id()
                        b["data-seg-id"] = seg_id
                        b["data-seg-type"] = "table_cell"
                        ph, tr_txt = extract_inline_gloss(b)
                        segments.append(
                            {
                                "id": seg_id,
                                "german": g_txt,
                                "contentType": "table_cell",
                                "bookId": book_id,
                                "chapterId": chapter_id,
                                "sectionAnchor": current_anchor,
                                "sourceFile": filename,
                                "sourceLocation": f"table:{i}:r{r_idx}:c{c_idx}",
                                "phoneticGuide": ph,
                                "textbookTranslation": tr_txt,
                                "translationProvenance": "textbook" if tr_txt else "none",
                                "wordBreakdown": [],
                                "grammarRefs": [],
                                "status": "extracted",
                                "needsReview": tr_txt is None,
                            }
                        )
            i += 1
            continue

        # 5. Appendix D exercises & answers
        if "bapp04" in filename and any(c in classes for c in ("num-list", "num-list1", "num-last", "num-last1", "unnumbered", "unnumbered-last")):
            txt = " ".join(el.get_text(" ", strip=True).split())
            if txt:
                seg_id = next_id()
                el["data-seg-id"] = seg_id
                ctype = "answer" if in_answer_key else "exercise"
                el["data-seg-type"] = ctype
                segments.append(
                    {
                        "id": seg_id,
                        "german": txt,
                        "contentType": ctype,
                        "bookId": book_id,
                        "chapterId": chapter_id,
                        "sectionAnchor": current_anchor,
                        "sourceFile": filename,
                        "sourceLocation": f"block:{i}",
                        "phoneticGuide": None,
                        "textbookTranslation": None,
                        "translationProvenance": "none",
                        "wordBreakdown": [],
                        "grammarRefs": [],
                        "status": "extracted",
                        "needsReview": True,
                    }
                )
            i += 1
            continue

        # 6. Appendix A verb heading entries: `wohnen (to live, to reside)`
        if "bapp01" in filename and "heading" in classes:
            txt = " ".join(el.get_text(" ", strip=True).split())
            m_verb = re.match(r"^([a-zäöüßA-ZÄÖÜ\s-]+?)\s*\(([^)]+)\)$", txt)
            if m_verb:
                seg_id = next_id()
                el["data-seg-id"] = seg_id
                el["data-seg-type"] = "verb_entry"
                segments.append(
                    {
                        "id": seg_id,
                        "german": m_verb.group(1).strip(),
                        "contentType": "verb_entry",
                        "bookId": book_id,
                        "chapterId": chapter_id,
                        "sectionAnchor": current_anchor,
                        "sourceFile": filename,
                        "sourceLocation": f"block:{i}",
                        "phoneticGuide": None,
                        "textbookTranslation": m_verb.group(2).strip(),
                        "translationProvenance": "textbook",
                        "wordBreakdown": [],
                        "grammarRefs": [],
                        "status": "extracted",
                        "needsReview": False,
                    }
                )
                i += 1
                continue

        # 7. Inline German words, phrases, and sentences inside prose / lists / sidebars
        bold_spans = el.find_all(class_=["zcheltbold", "zfrutigerbold"])
        for b in bold_spans:
            g_txt = " ".join(b.get_text(" ", strip=True).split())
            if not is_likely_german_bold(g_txt, filename):
                continue
            seg_id = next_id()
            b["data-seg-id"] = seg_id
            word_count = len(g_txt.split())
            if word_count >= 4 or g_txt.endswith((".", "!", "?")):
                ctype = "sentence"
            elif word_count >= 2:
                ctype = "phrase"
            else:
                ctype = "word"
            b["data-seg-type"] = ctype
            ph, tr_txt = extract_inline_gloss(b)
            segments.append(
                {
                    "id": seg_id,
                    "german": g_txt,
                    "contentType": ctype,
                    "bookId": book_id,
                    "chapterId": chapter_id,
                    "sectionAnchor": current_anchor,
                    "sourceFile": filename,
                    "sourceLocation": f"block:{i}",
                    "phoneticGuide": ph,
                    "textbookTranslation": tr_txt,
                    "translationProvenance": "textbook" if tr_txt else "none",
                    "wordBreakdown": [],
                    "grammarRefs": [],
                    "status": "extracted",
                    "needsReview": tr_txt is None,
                }
            )

        # 8. Also detect German sentences inside headings (e.g., "Guten Tag!", "Wie geht es Ihnen?")
        if any(c in classes for c in ("chap-title", "heading1", "heading2")):
            h_txt = " ".join(el.get_text(" ", strip=True).split())
            words_lower = {w.strip(".,!?:;\"'“”()").lower() for w in h_txt.split()}
            if any(ch in h_txt for ch in "äöüßÄÖÜ") or (words_lower & GERMAN_HINT_WORDS):
                seg_id = next_id()
                el["data-seg-id"] = seg_id
                el["data-seg-type"] = "heading"
                segments.append(
                    {
                        "id": seg_id,
                        "german": h_txt,
                        "contentType": "heading",
                        "bookId": book_id,
                        "chapterId": chapter_id,
                        "sectionAnchor": current_anchor,
                        "sourceFile": filename,
                        "sourceLocation": f"block:{i}",
                        "phoneticGuide": None,
                        "textbookTranslation": None,
                        "translationProvenance": "none",
                        "wordBreakdown": [],
                        "grammarRefs": [],
                        "status": "extracted",
                        "needsReview": True,
                    }
                )

        i += 1

    return segments, rasters


def extract_chapter(
    filename: str,
    book_id: str,
    toc_chapter: dict[str, Any] | None,
    all_files: list[str],
) -> tuple[dict[str, Any], list[dict[str, Any]], list[dict[str, Any]]]:
    """Extract and normalize a single OEBPS HTML/XHTML file."""
    path = OEBPS / filename
    soup = BeautifulSoup(path.read_text(encoding="utf-8"), "html.parser")

    # Handle front-matter title page image outside .story in 01_ffirs.html
    leading_html = ""
    if filename == "01_9781118491409-ffirs.html":
        eb = soup.find("div", class_="calibreEbookContent")
        if eb:
            for p in eb.find_all("p", recursive=False):
                if "copyright-text" in (p.get("class") or []):
                    for img in p.find_all("img"):
                        src = img.get("src", "")
                        if src.startswith("images/"):
                            img["src"] = f"/book-assets/{src}"
                        img["data-img-kind"] = "figure"
                    leading_html = str(p)
                    break

    outer_story = soup.find("div", class_="story")
    if not outer_story:
        raise RuntimeError(f"Missing .story in {filename}")
    inner_story = outer_story.find("div", class_="story") or outer_story

    clean_text_nodes(inner_story)

    # Rewrite image sources and classify images
    for img in inner_story.find_all("img"):
        src = img.get("src", "")
        if src.startswith("images/"):
            img["src"] = f"/book-assets/{src}"
        img["data-img-kind"] = classify_image(src)
        img["loading"] = "lazy"

    # Rewrite anchors safely
    for a in inner_story.find_all("a", href=True):
        raw_href = a["href"]
        if raw_href.startswith(("http://", "https://", "mailto:")):
            a["target"] = "_blank"
            a["rel"] = "noopener noreferrer"
        else:
            resolved = resolve_cross_book_href(a, filename, all_files)
            target_file, _, frag = resolved.partition("#")
            target_id = file_to_id(target_file)
            a["data-book-chapter"] = target_id
            if frag:
                a["data-book-anchor"] = frag
            a["href"] = f"#{target_id}" + (f"/{frag}" if frag else "")

    chap_label_el = inner_story.find("p", class_=["chap", "part"])
    chap_title_el = inner_story.find("p", class_=["chap-title", "part-title"])
    chapter_label = chap_label_el.get_text(" ", strip=True) if chap_label_el else ""
    chapter_title = (
        chap_title_el.get_text(" ", strip=True)
        if chap_title_el
        else (toc_chapter["title"] if toc_chapter else filename)
    )

    sections_meta = toc_chapter["sections"] if toc_chapter else []
    chapter_id = file_to_id(filename)

    segments, rasters = extract_segments_from_story(
        inner_story, filename, book_id, chapter_id, sections_meta
    )

    anchor_to_meta = {s["anchor"]: s for s in sections_meta}
    searchable_sections: list[dict[str, Any]] = []
    current_sec_anchor = "a1"
    current_sec_title = chapter_title
    current_texts: list[str] = []

    for child in inner_story.find_all(recursive=False):
        child_id = child.get("id")
        if child_id and child_id in anchor_set_from(anchor_to_meta):
            if current_texts:
                searchable_sections.append(
                    {
                        "anchor": current_sec_anchor,
                        "title": current_sec_title,
                        "text": " ".join(current_texts),
                    }
                )
            current_sec_anchor = child_id
            current_sec_title = anchor_to_meta[child_id]["title"]
            current_texts = [child.get_text(" ", strip=True)]
        else:
            txt = child.get_text(" ", strip=True)
            if txt:
                current_texts.append(txt)

    if current_texts:
        searchable_sections.append(
            {
                "anchor": current_sec_anchor,
                "title": current_sec_title,
                "text": " ".join(current_texts),
            }
        )

    chapter_doc = {
        "id": chapter_id,
        "file": filename,
        "bookId": book_id,
        "chapterLabel": chapter_label,
        "title": chapter_title,
        "sections": sections_meta,
        "searchableSections": searchable_sections,
        "html": leading_html + "".join(str(c) for c in inner_story.contents),
    }
    return chapter_doc, segments, rasters


def anchor_set_from(d: dict[str, Any]) -> set[str]:
    return set(d.keys())


def load_manifest() -> dict[str, Any]:
    if MANIFEST_PATH.exists():
        try:
            return json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
        except Exception:
            pass
    return {
        "version": 1,
        "lastUpdated": None,
        "lastCheckpointFile": None,
        "files": {},
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Resumable textbook extractor")
    parser.add_argument("--force", action="store_true", help="Re-extract even if already checkpointed")
    parser.add_argument("--sample", action="store_true", help="Extract only Phase 2 sample files")
    parser.add_argument("--file", type=str, help="Extract a single OEBPS filename")
    parser.add_argument("--limit", type=int, default=0, help="Max number of pending files to process")
    args = parser.parse_args()

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    CHAPTERS_DIR.mkdir(parents=True, exist_ok=True)
    SEGMENTS_DIR.mkdir(parents=True, exist_ok=True)

    all_content_files = sorted(
        p.name
        for p in OEBPS.iterdir()
        if p.suffix in (".html", ".xhtml") and p.name != "toc.xhtml"
    )

    if args.file:
        target_files = [args.file]
    elif args.sample:
        target_files = sorted(SAMPLE_FILES)
    else:
        target_files = all_content_files

    toc = parse_toc(set(all_content_files))
    toc_lookup: dict[str, tuple[str, dict[str, Any]]] = {}
    for book in toc["books"]:
        for ch in book["chapters"]:
            toc_lookup[ch["file"]] = (book["id"], ch)

    manifest = load_manifest()
    processed_now = 0

    for filename in target_files:
        src_path = OEBPS / filename
        file_hash = sha256_file(src_path)
        prev_entry = manifest["files"].get(filename)
        chapter_id = file_to_id(filename)
        out_ch_path = CHAPTERS_DIR / f"{chapter_id}.json"
        out_seg_path = SEGMENTS_DIR / f"{chapter_id}.json"

        if (
            not args.force
            and prev_entry
            and prev_entry.get("status") == "extracted"
            and prev_entry.get("sha256") == file_hash
            and out_ch_path.exists()
            and out_seg_path.exists()
        ):
            continue

        if args.limit > 0 and processed_now >= args.limit:
            break

        try:
            book_id, toc_ch = toc_lookup.get(filename, ("unknown", None))
            chapter_doc, segments, rasters = extract_chapter(
                filename, book_id, toc_ch, all_content_files + ["toc.xhtml"]
            )
            out_ch_path.write_text(
                json.dumps(chapter_doc, ensure_ascii=False, indent=2), encoding="utf-8"
            )
            out_seg_path.write_text(
                json.dumps(
                    {
                        "chapterId": chapter_id,
                        "file": filename,
                        "segments": segments,
                        "rasterAssets": rasters,
                    },
                    ensure_ascii=False,
                    indent=2,
                ),
                encoding="utf-8",
            )

            tb_trans = sum(1 for s in segments if s["translationProvenance"] == "textbook")
            manifest["files"][filename] = {
                "sha256": file_hash,
                "chapterId": chapter_id,
                "bookId": book_id,
                "status": "extracted",
                "sectionsCount": len(chapter_doc["sections"]),
                "segmentsCount": len(segments),
                "textbookTranslatedCount": tb_trans,
                "untranslatedCount": len(segments) - tb_trans,
                "rasterAssetCount": len(rasters),
                "error": None,
                "processedAt": datetime.now(timezone.utc).isoformat(),
            }
            manifest["lastCheckpointFile"] = filename
            manifest["lastUpdated"] = datetime.now(timezone.utc).isoformat()
            MANIFEST_PATH.write_text(
                json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
            )
            processed_now += 1
            print(
                f"[OK] {filename:34s} sections={len(chapter_doc['sections']):2d} "
                f"segments={len(segments):4d} tb_gloss={tb_trans:4d} rasters={len(rasters):2d}"
            )
        except Exception as exc:
            manifest["files"][filename] = {
                "sha256": file_hash,
                "chapterId": chapter_id,
                "status": "failed",
                "error": str(exc),
                "processedAt": datetime.now(timezone.utc).isoformat(),
            }
            manifest["lastUpdated"] = datetime.now(timezone.utc).isoformat()
            MANIFEST_PATH.write_text(
                json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
            )
            print(f"[ERR] {filename}: {exc}")

    # Rebuild global toc.json, search-index.json, raster-assets.json, and audit-report.json
    extracted_files = {
        fn for fn, meta in manifest["files"].items() if meta.get("status") == "extracted"
    }
    toc = parse_toc(extracted_files)
    (OUT_DIR / "toc.json").write_text(
        json.dumps(toc, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    search_entries: list[dict[str, str]] = []
    all_rasters: list[dict[str, Any]] = []
    by_type: dict[str, int] = {}
    total_segments = 0
    total_tb_translated = 0
    total_needs_review = 0

    for fn in all_content_files:
        cid = file_to_id(fn)
        ch_path = CHAPTERS_DIR / f"{cid}.json"
        seg_path = SEGMENTS_DIR / f"{cid}.json"
        if ch_path.exists():
            ch_data = json.loads(ch_path.read_text(encoding="utf-8"))
            for sec in ch_data.get("searchableSections", []):
                search_entries.append(
                    {
                        "chapterId": ch_data["id"],
                        "chapterTitle": ch_data["title"],
                        "anchor": sec["anchor"],
                        "sectionTitle": sec["title"],
                        "text": sec["text"],
                    }
                )
        if seg_path.exists():
            seg_data = json.loads(seg_path.read_text(encoding="utf-8"))
            all_rasters.extend(seg_data.get("rasterAssets", []))
            for seg in seg_data.get("segments", []):
                total_segments += 1
                t = seg["contentType"]
                by_type[t] = by_type.get(t, 0) + 1
                if seg["translationProvenance"] == "textbook":
                    total_tb_translated += 1
                if seg.get("needsReview"):
                    total_needs_review += 1

    (OUT_DIR / "search-index.json").write_text(
        json.dumps({"entries": search_entries}, ensure_ascii=False), encoding="utf-8"
    )
    (OUT_DIR / "raster-assets.json").write_text(
        json.dumps({"count": len(all_rasters), "assets": all_rasters}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    audit = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "totalSourceContentFiles": len(all_content_files),
        "extractedFilesCount": len(extracted_files),
        "failedFilesCount": sum(
            1 for m in manifest["files"].values() if m.get("status") == "failed"
        ),
        "searchIndexEntries": len(search_entries),
        "totalSegments": total_segments,
        "segmentsByType": dict(sorted(by_type.items())),
        "textbookTranslatedSegments": total_tb_translated,
        "segmentsWithoutTextbookTranslation": total_segments - total_tb_translated,
        "segmentsNeedingReview": total_needs_review,
        "rasterAssetsCount": len(all_rasters),
    }
    (OUT_DIR / "audit-report.json").write_text(
        json.dumps(audit, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    print("\n--- PHASE 3 EXTRACTION AUDIT ---")
    print(json.dumps(audit, indent=2))


if __name__ == "__main__":
    main()
