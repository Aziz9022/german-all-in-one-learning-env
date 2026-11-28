"""Extract authoritative TOC and representative sample chapters for Phase 2.

Writes structured JSON to `local-book-data/` (excluded from Git).
Preserves original textbook text, headings, dialogues, tables, and image refs.
"""

from __future__ import annotations

import json
import re
from pathlib import Path
from bs4 import BeautifulSoup, Tag

ROOT = Path(__file__).resolve().parent.parent
OEBPS = ROOT / "5fzmlxy5_files" / "OEBPS"
OUT_DIR = ROOT / "local-book-data"
CHAPTERS_DIR = OUT_DIR / "chapters"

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


def file_to_id(filename: str) -> str:
    """Return stable chapter/file identifier without extension."""
    return Path(filename).stem


def parse_toc() -> dict:
    """Parse `OEBPS/toc.xhtml` into a structured Book -> Chapter -> Section tree."""
    toc_path = OEBPS / "toc.xhtml"
    soup = BeautifulSoup(toc_path.read_text(encoding="utf-8"), "html.parser")
    story = soup.find("div", class_="story")
    if not story:
        raise RuntimeError("Could not find <div class='story'> in toc.xhtml")

    books: list[dict] = []
    # Front matter pseudo-book for Introduction
    front_book = {
        "id": "front-matter",
        "title": "Front Matter & Introduction",
        "file": "01_9781118491409-ffirs.html",
        "chapters": [],
    }
    books.append(front_book)

    current_book: dict | None = front_book
    current_chapter: dict | None = None
    current_h1: dict | None = None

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
                    "available": file_part in SAMPLE_FILES,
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
                    "chapters": [],
                }
                books.append(current_book)
                current_chapter = None
                current_h1 = None
        elif "toc-chap" in cls:
            current_chapter = {
                "id": chapter_id,
                "file": file_part,
                "title": title,
                "available": file_part in SAMPLE_FILES,
                "sections": [],
            }
            if current_book is not None:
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
            # Cheat Sheet / Download CD Content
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
                    "available": file_part in SAMPLE_FILES,
                    "sections": [],
                }
            )

    return {
        "bookTitle": "German All-in-One For Dummies",
        "books": books,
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
    parent_text = a_tag.parent.get_text(" ", strip=True) if a_tag.parent else ""
    link_text = a_tag.get_text(" ", strip=True)

    # Check patterns like "Book III, Chapter 2" or "Chapter 2 in Book III"
    m_ch = re.search(r"Chapter\s+(\d+)", link_text)
    if m_ch:
        ch_num = int(m_ch.group(1))
        m_bk_before = re.search(
            r"Book\s+(I|II|III|IV)\s*,?\s*" + re.escape(link_text), parent_text
        )
        m_bk_after = re.search(
            re.escape(link_text) + r"\s+(?:in|of)\s+Book\s+(I|II|III|IV)", parent_text
        )
        m_bk = m_bk_before or m_bk_after
        if m_bk:
            bk_prefix = BOOK_FILE_PREFIX[m_bk.group(1)]
            target_suffix = f"-{bk_prefix}ch{ch_num:02d}.html"
            for candidate in all_files:
                if candidate.endswith(target_suffix):
                    file_part = candidate
                    break

    return f"{file_part}#{frag}" if frag else file_part


def classify_image(src: str) -> str:
    name = Path(src).name
    if name in ("arrow.png", "check.png") or "_fmt.png" in name and (
        name.startswith(("tip", "remember", "culturalwisdom", "playthis", "pt_webextra"))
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


def extract_chapter(filename: str, toc_chapter: dict | None, all_files: list[str]) -> dict:
    """Extract and normalize a single OEBPS HTML file into section-ready data."""
    path = OEBPS / filename
    soup = BeautifulSoup(path.read_text(encoding="utf-8"), "html.parser")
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

    # Extract chapter metadata and split content into sections by heading1/heading2 anchors
    chap_label_el = inner_story.find("p", class_="chap")
    chap_title_el = inner_story.find("p", class_="chap-title")
    chapter_label = chap_label_el.get_text(" ", strip=True) if chap_label_el else ""
    chapter_title = (
        chap_title_el.get_text(" ", strip=True)
        if chap_title_el
        else (toc_chapter["title"] if toc_chapter else filename)
    )

    # Build searchable plain-text segments per anchor section
    sections_meta = toc_chapter["sections"] if toc_chapter else []
    anchor_to_meta = {s["anchor"]: s for s in sections_meta}

    searchable_sections: list[dict] = []
    current_sec_anchor = "a1"
    current_sec_title = chapter_title
    current_texts: list[str] = []

    for child in inner_story.find_all(recursive=False):
        child_id = child.get("id")
        if child_id and child_id in anchor_to_meta:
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

    return {
        "id": file_to_id(filename),
        "file": filename,
        "chapterLabel": chapter_label,
        "title": chapter_title,
        "sections": sections_meta,
        "searchableSections": searchable_sections,
        "html": "".join(str(c) for c in inner_story.contents),
    }


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    CHAPTERS_DIR.mkdir(parents=True, exist_ok=True)

    all_files = sorted(
        p.name for p in OEBPS.iterdir() if p.suffix in (".html", ".xhtml")
    )
    toc = parse_toc()

    toc_lookup: dict[str, dict] = {}
    for book in toc["books"]:
        for ch in book["chapters"]:
            toc_lookup[ch["file"]] = ch

    (OUT_DIR / "toc.json").write_text(
        json.dumps(toc, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    for filename in sorted(SAMPLE_FILES):
        data = extract_chapter(filename, toc_lookup.get(filename), all_files)
        out_file = CHAPTERS_DIR / f"{data['id']}.json"
        out_file.write_text(
            json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8"
        )
        print(f"Extracted {filename} -> {out_file.relative_to(ROOT)} ({len(data['sections'])} sections)")


if __name__ == "__main__":
    main()
