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

## 6. Chapter-by-Chapter Lazy Loading + Precomputed Global Search Index (Phase 3)
- **Decision:** Extract all 42 OEBPS content files into per-chapter JSON files under `local-book-data/chapters/` alongside a compact `search-index.json` (538 sections) and `segments/<id>.json` (9,627 structured segments). Load only `toc.json` and `search-index.json` at app startup and fetch individual chapter JSONs on demand.
- **Reason:** Keeps initial startup fast and avoids mounting 880 pages into memory at once while supporting instant search across all 5 books and appendices.

## 7. Honest Provenance Tagging & Pending Raster Transcription
- **Decision:** Tag inline textbook translations as `translationProvenance: "textbook"`, leave segments without inline glosses as `translationProvenance: "none"` (`status: "extracted"`, `needsReview: true`), and inventory all 202 `-tb`/`-un`/`IFC_` PNG assets in `raster-assets.json` (`transcriptionStatus: "pending"`).
- **Reason:** Never marks unverified or missing translations as verified and tracks raster tables/chalkboards explicitly for Phase 4/8 processing.

## 8. Honest Mastery Tracking & Structured Mistake Feedback (Phase 6)
- **Decision:** Compute chapter readiness (`unread`, `read`, `practised`, `understood_provisionally`, `needs_revision`) strictly from reading + latest exercise outcomes, never from page views alone, and surface a structured 5-part explanation on every incorrect answer without gamification, scores, or streak UI.
- **Reason:** Preserves genuine comprehension over superficial completion metrics and keeps revision grounded in specific grammatical reasoning.

## 9. IndexedDB Primary Persistence & Privacy-Safe Personal Backups (Phase 7)
- **Decision:** Use a zero-dependency native `IndexedDB` wrapper (`german-all-in-one-db`) paired with synchronous `localStorage` fallback for instant boot, and define a strict `schemaVersion: 1` JSON backup format (`LearningBackupV1`) containing only learner state (never copyrighted book HTML).
- **Reason:** Avoids `localStorage` size limits when caching extracted chapters/segments offline, ensures lossless upgrade from Phases 2–6, and allows safe cross-device backup/restore without redistributing publisher text.

## 10. Raster PNG OCR Search Indexing with Honest Draft Provenance (Phase 8)
- **Decision:** Run local Windows `de-DE` OCR (`Windows.Media.Ocr`) over the 202 rasterized `-tb*.png` tables and `-un*.png` chalkboards after alpha-to-white compositing, store transcripts as `transcriptionStatus: "ocr_draft"` (`needsReview: true`), and append them only to `search-index.json` while keeping the original raster images intact in the reader.
- **Reason:** Makes vocabulary inside raster tables/chalkboards searchable without altering original textbook visuals or presenting unreviewed OCR output as publisher-verified text.

## 11. Responsive Mobile Full-Screen Drawers & Auto-Close on Navigation (Phase 9)
- **Decision:** Render `ContextualPanel`, `VocabularyDrawer`, and `NotesDrawer` as full-viewport overlays (`fixed inset-0 z-40 w-full`) on `< 768px` screens while retaining side-by-side split-pane layout (`md:static md:w-80 lg:w-96`) on tablets and desktops, and auto-close active overlays on mobile when jumping to a source location.
- **Reason:** Prevents right-hand drawers from squeezing `<main>` into a ~70px column on `390px` mobile screens while keeping desktop multi-pane workflows smooth.
