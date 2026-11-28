# PROJECT.md — German All-in-One For Dummies Learning Environment

## Objective
Transform the user's local copy of *German All-in-One For Dummies* (Consumer Dummies, Wiley, ~880 pages, 5 books + 5 appendices) into a distraction-free, local-first, interactive German learning environment tailored for a beginner / early A1 learner.

## Core Philosophy
- Reading comprehension and actual grammatical understanding come first.
- Zero gamification, streaks, badges, decorative dashboards, or permanently visible AI chat panels.
- Original textbook structure, text, tables, dialogues, and illustrations are preserved verbatim and kept strictly local (excluded from Git).

## Technical Stack
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4
- **Sanitization:** DOMPurify
- **Icons:** Lucide React
- **Audio (Phase 5):** Browser `window.speechSynthesis` (explicitly labeled as synthetic speech)
- **Storage (Phase 2 → Phase 7):** `localStorage` for lightweight UI/typography preferences; IndexedDB (`idb`) for imported book content, translations, vocabulary, notes, bookmarks, and revision state
- **Content Pipeline (Phase 3 / 8):** Python 3.13 extraction scripts parsing `5fzmlxy5_files/OEBPS/` into `.gitignore`d `local-book-data/`

## Directory Structure
```text
.
├── .gitignore                 # Excludes copyrighted source HTML/images and local-book-data/
├── PROJECT.md                 # Architecture and project overview
├── TASKS.md                   # Phase tracking and current status
├── CONTENT_STATUS.md          # Source audit, extraction, and translation status
├── DECISIONS.md               # Architectural decision log
├── package.json               # Frontend dependencies and scripts
├── vite.config.ts             # Vite config + local-only dev middleware for book assets/data
├── index.html
├── scripts/
│   └── extract_book.py        # Resumable source HTML parser -> local-book-data/
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── types/                 # Book, TOC, Preferences, Bookmarks/Notes types
    ├── utils/                 # Sanitization, preferences, local storage helpers
    ├── hooks/                 # Theme, preferences, reading state hooks
    └── components/            # Sidebar, TopBar, ChapterReader, TypographyPanel, etc.
```

## Copyright & Privacy Boundary
- `5fzmlxy5.html`, `5fzmlxy5_files/`, `folder-structure.txt`, and `local-book-data/` are listed in `.gitignore`.
- The Vite dev server mounts `local-book-data/` and `5fzmlxy5_files/OEBPS/images/` locally at runtime without bundling copyrighted content into Git.
