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

## Phase 3 Full Extraction Audit (`local-book-data/audit-report.json`)
- **Source content files extracted:** `42 / 42` (`0` failed)
- **Resumable checkpoint manifest:** `local-book-data/processing-manifest.json` (SHA-256 verified per file)
- **Global search index entries:** `538` sections across all 42 files (`local-book-data/search-index.json`)
- **Broken internal chapter links after normalization:** `0`
- **Total extracted German segments:** `9,627`
  - `word`: `3,091`
  - `sentence`: `2,165`
  - `phrase`: `1,631`
  - `dictionary_entry`: `1,314` (657 Appendix B + 657 Appendix C)
  - `table_cell`: `550`
  - `dialogue_line`: `319`
  - `answer`: `239` (Appendix D Answer Key)
  - `exercise`: `200` (Appendix D activities)
  - `heading`: `97`
  - `verb_entry`: `21` (Appendix A verb blocks)
- **Translation provenance (Phase 4 comprehension audit — `local-book-data/translation-audit.json`):**
  - `appendixAVerbsCount`: `18` full conjugation paradigms (`local-book-data/verbs.json`)
  - `unifiedLexiconCount`: `2,423` unified entries (`local-book-data/lexicon.json`: Appendix B, Appendix C, and chapter glosses)
  - `segmentsWithWordBreakdown`: `9,609 / 9,627`
  - `textbook`: `6,424` (`status: "extracted"`, inline textbook translations preserved verbatim)
  - `textbook_crossref`: `1,262` (`status: "translated"`, `needsReview: true`, unambiguous match from textbook lexicon)
  - `generated`: `341` (`status: "translated"`, `needsReview: true`, assembled from token/morphology breakdown)
  - `none`: `1,600` (`status: "needs_review"`, e.g., Appendix D exercises/blanks and unmatched items)
- **Rasterized Tables & Chalkboards (`local-book-data/raster-assets.json`):**
  - `202` PNG assets (`-tb*.png` tables, `-un*.png` chalkboards/figures, `IFC_top/bottom.png`) cataloged with pixel dimensions (`transcriptionStatus: "pending"`).
