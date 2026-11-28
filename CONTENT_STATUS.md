# CONTENT_STATUS.md — Textbook Extraction & Translation Audit

## Source Inventory (Verified Phase 1)
- **Total OEBPS HTML/XHTML files:** 43 (42 content files + `toc.xhtml`; plus root `5fzmlxy5.html`)
- **Total story words:** 180,662 (177,834 excluding `toc.xhtml`)
- **Books & Chapters:**
  - Front Matter: Title/Copyright (`01_...-ffirs.html`), TOC (`toc.xhtml`), Introduction (`03_...-intro.html`)
  - Book I: Getting Started with German (part opener + Chapters 1–7)
  - Book II: Speaking German on the Go (part opener + Chapters 1–6)
  - Book III: Assembling the Grammatical Foundations (part opener + Chapters 1–8)
  - Book IV: Building Detail and Precision (part opener + Chapters 1–7)
  - Book V: The Appendixes (part opener + Appendix A–E + Cheat Sheet `42_...-cheat.xhtml` + CD notice `43_...-add.xhtml`)
- **Assets:** 218 PNGs in `OEBPS/images/` + `cover.jpeg` (0 missing, 0 unreferenced)

## Phase 8 Full Textbook Processing & Structural Audit (`local-book-data/full-content-audit.json`)
- **Verification command:** `npm run audit` (`scripts/audit_book.py`) — exited with `0` (`0` structural defects).
- **Source content files extracted:** `42 / 42` (`0` failed, `0` unavailable chapters in `toc.json`)
- **Resumable checkpoint manifest:** `local-book-data/processing-manifest.json` (SHA-256 verified per file)
- **Global search index entries:** `538` sections across all 42 files (`local-book-data/search-index.json`), with `121` sections enriched with `[Table/Figure OCR]` draft text
- **Internal & Cross-Book Links:** `492 / 492` checked — `0` broken links, `0` cross-book mismatches (resolved all `25` publisher `Book II / III / IV -> bk01` regex/link defects by matching `(IV|III|II|I)` in `extract_book.py`)
- **Images & Assets:** `2,209 / 2,209` `<img src>` references verified on disk (`0` missing), `0` orphan `[data-seg-id]` hooks, `0` soft hyphens (`\u00ad`), `0` empty German segments
- **Total extracted German segments:** `9,603`
  - `word`: `3,090`
  - `sentence`: `2,143`
  - `phrase`: `1,631`
  - `dictionary_entry`: `1,314` (657 Appendix B + 657 Appendix C)
  - `table_cell`: `550`
  - `dialogue_line`: `318`
  - `answer`: `239` (Appendix D Answer Key)
  - `exercise`: `200` (Appendix D activities)
  - `heading`: `97`
  - `verb_entry`: `21` (Appendix A verb blocks)
- **Translation provenance (`local-book-data/translation-audit.json`):**
  - `appendixAVerbsCount`: `18` full conjugation paradigms (`local-book-data/verbs.json`)
  - `unifiedLexiconCount`: `2,423` unified entries (`local-book-data/lexicon.json`: Appendix B, Appendix C, and chapter glosses)
  - `segmentsWithWordBreakdown`: `9,586 / 9,603` (remaining `17` are underscore fill-in blanks in Appendix D)
  - `textbook`: `6,423` (`status: "extracted"`, inline textbook translations preserved verbatim)
  - `textbook_crossref`: `1,262` (`status: "translated"`, `needsReview: true`, unambiguous match from textbook lexicon)
  - `generated`: `341` (`status: "translated"`, `needsReview: true`, assembled from token/morphology breakdown)
  - `none`: `1,577` (`status: "needs_review"`, e.g., Appendix D exercises/answers, headings, and unmatched items)
- **Rasterized Tables & Chalkboards (`local-book-data/raster-assets.json` via `scripts/transcribe_rasters.py` + `scripts/ocr_rasters.ps1`):**
  - `202` PNG assets (`95` `-tb*.png` tables, `105` `-un*.png` chalkboards/figures, `2` `IFC_*.png` cheat sheets) processed with Windows `de-DE` OCR after alpha-to-white compositing and dark-background inversion:
    - `198` `transcriptionStatus: "ocr_draft"` (`needsReview: true`, indexed into `search-index.json`)
    - `4` `transcriptionStatus: "no_text"` (pure illustrations/diagrams)
