# DECISIONS.md — Architectural Decision Log

## 1. Local-First SPA with Vite + React + TypeScript + Tailwind CSS
- **Decision:** Build a local-first React + TypeScript + Vite SPA styled with Tailwind CSS v4.
- **Reason:** Runs offline/locally with zero paid backend, provides fast chapter-by-chapter loading, clean responsive desktop/Android layouts, and straightforward integration with `DOMPurify`, `IndexedDB`, and browser `SpeechSynthesis`.

## 2. Strict Copyright Isolation via `.gitignore` and Local Asset Mounting
- **Decision:** Exclude `5fzmlxy5.html`, `5fzmlxy5_files/`, `folder-structure.txt`, and extracted `local-book-data/` from Git. Serve book images and extracted chapter JSON locally via Vite dev/preview middleware (and support local JSON/folder import for standalone use).
- **Reason:** Complies with copyright boundaries so private textbook content is never committed to Git or published to GitHub Pages, while allowing instant local reading during development.

## 3. Global Typography via CSS Custom Properties
- **Decision:** Control font size (`80%–160%`), font family (`system | sans | serif`), line height, paragraph spacing, and reading width through root CSS variables applied uniformly across textbook prose, dialogues, tables, notes, and contextual panels.
- **Reason:** Guarantees consistent accessibility without per-page typography drift.

## 4. Calibre HTML Normalization & Semantic Preservation
- **Decision:** Strip Calibre wrapper chrome (`calibreMeta`, `calibreEbNavTop`, `calibreEbNav`, `calibreToc`), sanitize body HTML with DOMPurify, preserve original semantic classes (`.talkin-the-talk-*`, `.normal-w-icon`, `.dummies-table`, `.sidebar`, etc.), and rewrite relative `images/` paths and `#aN` section anchors to work inside the SPA reader.
- **Reason:** Preserves original textbook organization, formatting, dialogues, and illustrations while fixing Calibre's cramped fixed `600px` layout and relative path constraints.

## 5. Honest Handling of Unextracted Chapters in Phase 2
- **Decision:** Populate the sidebar with the complete authentic `toc.xhtml` hierarchy, clearly distinguish loaded sample chapters from chapters pending Phase 3/8 extraction, and never fabricate placeholder textbook text.
- **Reason:** Adheres to incremental phase delivery and strict factual accuracy.
