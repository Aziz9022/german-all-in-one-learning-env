# CONTENT_STATUS.md — Textbook Extraction & Translation Audit

## Source Inventory (Verified Phase 1)
- **Total OEBPS HTML/XHTML files:** 43 (plus root `5fzmlxy5.html`)
- **Total story words:** 180,662 (177,834 excluding `toc.xhtml`)
- **Books & Chapters:**
  - Front Matter: Title/Copyright (`01_...-ffirs.html`), TOC (`toc.xhtml`), Introduction (`03_...-intro.html`)
  - Book I: Getting Started with German (Chapters 1–7) — 7 chapters
  - Book II: Speaking German on the Go (Chapters 1–6) — 6 chapters
  - Book III: Assembling the Grammatical Foundations (Chapters 1–8) — 8 chapters
  - Book IV: Building Detail and Precision (Chapters 1–7) — 7 chapters
  - Book V: The Appendixes (Appendix A–E) — 5 appendices + Cheat Sheet (`42_...-cheat.xhtml`) + CD notice (`43_...-add.xhtml`)
- **Assets:** 218 PNGs in `OEBPS/images/` + `cover.jpeg` (0 missing, 0 unreferenced)
- **Dialogues (*Talkin' the Talk*):** 48 blocks across Book I (25) and Book II (23)
- **Tables:** 35 native HTML `<table>` elements + 96 `-tb*.png` table images
- **Chalkboards / Figures (`-un*.png`):** 105 image references
- **Mini-Dictionaries:** Appendix B (657 German–English entries), Appendix C (657 English–German entries)
- **Fun & Games (Appendix D):** 28 chapter activity sets + 1 Answer Key

## Phase 2 Sample Extraction Status
| File | Title | Extraction Status | Translation Status | Notes |
| --- | --- | --- | --- | --- |
| `toc.xhtml` | Table of Contents | Extracted (Phase 2) | N/A | Full authoritative Book → Chapter → Section hierarchy |
| `03_9781118491409-intro.html` | Introduction | Extracted (Phase 2) | Textbook only | Conventions, icons, overview |
| `05_9781118491409-bk01ch01.html` | Book I, Ch 1: Warming Up to German Basics | Extracted (Phase 2) | Textbook only | Cognates, false friends, pronunciation, `-tb` table images |
| `07_9781118491409-bk01ch03.html` | Book I, Ch 3: Meeting and Greeting | Extracted (Phase 2) | Textbook only | 9 dialogues, Words to Know boards, icons |
| `20_9781118491409-bk03ch01.html` | Book III, Ch 1: Laying Out the Basics | Extracted (Phase 2) | Textbook only | Foundational grammar terminology |
| `21_9781118491409-bk03ch02.html` | Book III, Ch 2: Word Gender and Case | Extracted (Phase 2) | Textbook only | Native HTML tables (`Table 2-1`, `Table 2-2`, etc.) |

*All remaining 37 content files are pending Phase 3/8 extraction.*
