# TASKS.md — Development Progress

## Completed
- **Phase 1 — Source Inspection & Architecture Analysis:**
  - Inspected workspace directory (`5fzmlxy5.html`, `5fzmlxy5_files/OEBPS/`, 43 OEBPS HTML/XHTML files, 3 CSS files, 218 PNGs + 1 cover JPEG).
  - Verified 0 broken file links, 0 broken `#aN` anchor fragments, 0 missing images.
  - Identified 96 rasterized `-tb*.png` tables and 105 `-un*.png` chalkboards/figures, plus 160+ potential publisher cross-book link mismatches in prose.
  - Confirmed `node v22.23.1`, `npm 10.9.8`, `Python 3.13.9`, `git 2.55.0`, `gh` auth.
- **Phase 2 — Core Reading Experience:**
  - Initialized Git repository with `.gitignore` excluding `5fzmlxy5.html`, `5fzmlxy5_files/`, `folder-structure.txt`, and `local-book-data/`.
  - Created `PROJECT.md`, `TASKS.md`, `CONTENT_STATUS.md`, and `DECISIONS.md`.
  - Scaffolded React 19 + TypeScript + Vite + Tailwind CSS v4 + DOMPurify + Lucide React application.
  - Built `scripts/extract_sample.py` extracting full `toc.xhtml` hierarchy and 5 representative chapters (`intro`, `bk01ch01`, `bk01ch03`, `bk03ch01`, `bk03ch02`).
  - Implemented collapsible `Book → Chapter → Section` sidebar, global typography controls (`80%–160%`, System/Sans/Serif, line height, paragraph spacing, reading width), Light/Dark/System themes, distraction-free mode, bookmarks, personal notes, and full-text + TOC search.
  - Verified desktop (`1440x900`) and mobile (`390x844`) layouts, persistence across reload, cross-chapter search jumps, and zero console/network errors in headless browser testing.
- **Phase 3 — Content Extraction Pipeline:**
  - Built resumable `scripts/extract_book.py` with SHA-256 checkpointing (`local-book-data/processing-manifest.json`), full-book extraction (`42 / 42` content files, `0` failed), `9,627` structured German segments with `data-seg-id` DOM hooks, `538`-entry `search-index.json`, `202`-item `raster-assets.json`, and `audit-report.json`.
  - Updated `App.tsx` and `SearchModal.tsx` for on-demand chapter-by-chapter loading + caching and full-book search via `search-index.json`.
  - Added styling in `src/index.css` for book part openers, mini-dictionaries (Appendix B & C), numbered exercises (Appendix D), and front matter.
- **Phase 4 — Translation & Comprehension Engine:**
  - Built resumable `scripts/build_comprehension.py` generating `verbs.json` (18 Appendix A paradigms), `lexicon.json` (2,423 unified entries), `translation-audit.json`, and enriched segment records (`9,609 / 9,627` word breakdowns, `6,424` textbook + `1,262` cross-ref + `341` generated + `1,600` untranslated `needs_review`).
  - Built 20-topic beginner-friendly 9-step Grammar Reference (`src/data/grammarTopics.ts`), integrated `ReferenceDrawer` (Grammar, Verb Tables, Mini-Dictionary), and contextual word/sentence `ContextualPanel` with step-by-step explanation drawer (`src/utils/lookup.ts`).
- **Phase 5 — Audio (`SpeechSynthesis` Pronunciation & Dialogue Playback):**
  - Implemented `src/utils/speech.ts` and `src/hooks/useSpeech.ts` with `de-DE`-prioritized German voice detection, strict no-English-voice fallback guardrail, overlap cancellation, safe sentence chunking, and `0.75x / 0.85x / 1.0x / 1.15x` rate controls.
  - Added `AudioPopover`, `AudioMiniBar`, inline **"Listen to Dialogue"** / **"Slow (0.75x)"** bars on *Talkin' the Talk* blocks, active spoken-line highlighting, and pronunciation buttons across `ContextualPanel` and `ReferenceDrawer`, explicitly labeled as synthetic browser speech.
- **Phase 6 — Integrated Learning, Practice & Personal Vocabulary:**
  - Added one-click **Save Word** / **Save Sentence** actions inside `ContextualPanel` with local persistence (`gd_vocab_v1`, `gd_saved_sentences_v1`, `gd_exercise_attempts_v1`).
  - Built inline `SectionPractice` inside `ChapterReader` (`src/data/exercises.ts` — 22 exercises covering multiple choice, fill-in-the-blank, article identification, verb conjugation, sentence ordering, error correction, listening via TTS, and word matching) with mandatory **5-part mistake explanations** on wrong answers and direct links to the integrated Grammar Reference.
  - Implemented honest concept/chapter mastery tracking (`src/utils/srs.ts`: `unread`, `read`, `practised`, `understood_provisionally`, `needs_revision`) driven strictly by reading + exercise performance (zero scores, streaks, or badges).
  - Built `VocabularyDrawer` (`TopBar` -> `Vocab`) supporting saved words (with personal notes, gender/plural, pronunciation, and source links), saved sentences, and distraction-free spaced-repetition revision (`German → English`, `English → German`, `Needs Review`, `Sentences`).
- **Phase 7 — IndexedDB Persistence & JSON Backup/Restore:**
  - Built native `IndexedDB` persistence layer (`src/utils/db.ts`, database `german-all-in-one-db`, stores `kv`, `bookmarks`, `notes`, `vocab`, `sentences`, `chapters`, `segments`) with automatic one-time migration from existing `localStorage` data, boot hydration, and offline caching of fetched chapters/segments.
  - Built versioned personal backup utilities (`src/utils/backup.ts`, `LearningBackupV1` schema) with strict JSON validation (`validateLearningBackupJson`), non-destructive `mergeLearningData`, and optional local textbook bundle import into IndexedDB (`idbImportBookBundle`).
  - Added `DataBackupModal` (`src/components/DataBackupModal.tsx`) accessible from the `TopBar` database icon button for live IndexedDB status inspection, JSON export, merge/replace restore with preview, and offline textbook bundle import.
- **Phase 8 — Full Textbook Processing & Content Audit:**
  - Fixed all `25` cross-book publisher link bugs in `scripts/extract_book.py` (`(IV|III|II|I)` precedence + block-parent matching), filtered empty dialogue tokens and English meta-headings (`ENGLISH_BOLD_STOPWORDS`), and re-extracted all `42 / 42` chapters (`9,603` segments).
  - Built Windows `de-DE` OCR pipeline (`scripts/ocr_rasters.ps1` + `scripts/transcribe_rasters.py`) transcribing `202` raster table/chalkboard PNGs (`198` `ocr_draft` flagged `needsReview: true`, `4` `no_text`), enriching `121` search-index sections so table/chalkboard terms are searchable.
  - Built automated structural verifier (`scripts/audit_book.py`, `npm run audit`) confirming `492 / 492` valid internal links (`0` broken, `0` cross-book mismatches), `2,209 / 2,209` images on disk, `0` orphan DOM segments, and `0` soft hyphens (`local-book-data/full-content-audit.json`).
- **Phase 9 — End-to-End Desktop & Mobile Verification:**
  - Verified `npm run build` (`tsc -b && vite build`) and `npm run audit` (`0` structural defects across all `42` chapters).
  - Ran full desktop (`1440x900`) and mobile (`390x844`) end-to-end browser QA across reading, themes/typography, distraction-free focus, contextual breakdowns, Grammar/Verbs/Dictionary references, TTS dialogue audio, inline practice exercises, vocabulary SRS, and local storage backup/restore.
  - Caught and fixed mobile right-drawer squeezing (`ContextualPanel`, `VocabularyDrawer`, and `NotesDrawer` now open as full-screen `fixed inset-0 z-40` sheets on `< 768px` and auto-close on mobile source navigation, while preserving side-by-side split-pane layout on `md:` and desktop viewports).
- **Phase 10 — Private Multi-Device & Mobile GitHub Setup:**
  - Enabled LAN-accessible `vite --host` / `vite preview --host` in `package.json` and `vite.config.ts` so mobile phones on the same Wi-Fi can open the reader immediately.
  - Updated `.gitignore` for private personal sync (including `5fzmlxy5*` and `local-book-data/` while keeping `node_modules/`, `dist/`, and `_tmp_*` excluded) and added `README.md` with setup, mobile LAN, and JSON backup transfer instructions.
  - Created private GitHub repository and pushed full workspace cleanly.

## Current Task
- Ready for multi-computer clone and mobile LAN learning.

## Pending Tasks
- **Phase 3:** Full deterministic content extraction pipeline + processing manifest + `-tb`/`-un` PNG transcription plan.
- **Phase 4:** Translation extraction, contextual breakdown, 9-step Grammar Explanation Engine, Appendix A/B/C integration.
- **Phase 5:** Browser SpeechSynthesis audio engine (`de-DE` voice detection, speed controls, dialogue playback).
- **Phase 6:** Contextual word/sentence panel, section exercises with mistake explanations, vocabulary & spaced repetition.
- **Phase 7:** IndexedDB persistence & versioned JSON backup/restore.
- **Phase 8:** Full textbook processing & content audit.
- **Phase 9:** End-to-end desktop & mobile testing.
- **Phase 10:** Optional GitHub deployment (public app only, no copyrighted content).

## Known Issues / Notes
- Cross-book `Chapter X` hyperlinks in original EPUB prose sometimes link to Book I instead of Book III/IV; link normalization will resolve these using surrounding `Book I–V` context.
- 96 tables and 105 "Words to Know"/figures are raster PNGs and require structured transcription in Phase 3/8.
