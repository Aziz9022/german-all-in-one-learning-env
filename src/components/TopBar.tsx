import {
  Bookmark,
  Database,
  Layers,
  Library,
  Maximize2,
  Minimize2,
  PanelLeftOpen,
  Search,
  StickyNote,
  Type,
  Volume2,
} from 'lucide-react';

interface TopBarProps {
  bookTitle: string;
  chapterTitle: string;
  sectionProgressText: string;
  sidebarOpen: boolean;
  distractionFree: boolean;
  isBookmarked: boolean;
  typographyOpen: boolean;
  notesOpen: boolean;
  vocabOpen: boolean;
  vocabCount: number;
  backupOpen: boolean;
  referenceOpen: boolean;
  audioOpen: boolean;
  audioRate: number;
  hasGermanVoice: boolean;
  onToggleSidebar: () => void;
  onOpenSearch: () => void;
  onToggleReference: () => void;
  onToggleAudio: () => void;
  onToggleBookmark: () => void;
  onToggleNotes: () => void;
  onToggleVocab: () => void;
  onToggleBackup: () => void;
  onToggleTypography: () => void;
  onToggleDistractionFree: () => void;
}

export function TopBar({
  bookTitle,
  chapterTitle,
  sectionProgressText,
  sidebarOpen,
  distractionFree,
  isBookmarked,
  typographyOpen,
  notesOpen,
  vocabOpen,
  vocabCount,
  backupOpen,
  referenceOpen,
  audioOpen,
  audioRate,
  hasGermanVoice,
  onToggleSidebar,
  onOpenSearch,
  onToggleReference,
  onToggleAudio,
  onToggleBookmark,
  onToggleNotes,
  onToggleVocab,
  onToggleBackup,
  onToggleTypography,
  onToggleDistractionFree,
}: TopBarProps) {
  return (
    <header
      className="app-ui-chrome sticky top-0 z-30 flex h-12 shrink-0 items-center justify-between gap-2 border-b px-3"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
        color: 'var(--text-primary)',
      }}
    >
      <div className="flex min-w-0 items-center gap-2">
        {!distractionFree && !sidebarOpen && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="hidden rounded-md p-1.5 transition-colors hover:bg-black/5 dark:hover:bg-white/5 lg:inline-flex"
            style={{ color: 'var(--text-secondary)' }}
            aria-label="Open navigation sidebar"
            title="Show contents"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        )}
        {!distractionFree && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="inline-flex rounded-md p-1.5 transition-colors hover:bg-black/5 dark:hover:bg-white/5 lg:hidden"
            style={{ color: 'var(--text-secondary)' }}
            aria-label="Toggle navigation menu"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        )}

        <div className="min-w-0">
          {!distractionFree && (
            <div className="truncate text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              {bookTitle}
            </div>
          )}
          <div className="flex items-center gap-2">
            <span className="truncate text-xs font-semibold sm:text-sm">{chapterTitle}</span>
            {sectionProgressText && (
              <span
                className="hidden shrink-0 rounded px-1.5 py-0.5 text-[11px] sm:inline-block"
                style={{
                  backgroundColor: 'var(--bg-muted)',
                  color: 'var(--text-secondary)',
                }}
              >
                {sectionProgressText}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={onOpenSearch}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs transition-colors hover:bg-black/5 dark:hover:bg-white/5"
          style={{ color: 'var(--text-secondary)' }}
          aria-label="Search within textbook"
          title="Search (Ctrl+K)"
        >
          <Search className="h-4 w-4" />
          <span className="hidden md:inline">Search</span>
        </button>

        <button
          type="button"
          onClick={onToggleReference}
          aria-pressed={referenceOpen}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs transition-colors hover:bg-black/5 dark:hover:bg-white/5"
          style={{ color: referenceOpen ? 'var(--accent)' : 'var(--text-secondary)' }}
          aria-label="Open Grammar, Verb Tables, and Mini-Dictionary"
          title="Grammar, Verbs & Dictionary"
        >
          <Library className="h-4 w-4" />
          <span className="hidden lg:inline">Reference</span>
        </button>

        <button
          type="button"
          onClick={onToggleAudio}
          aria-pressed={audioOpen}
          className="relative inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs transition-colors hover:bg-black/5 dark:hover:bg-white/5"
          style={{ color: audioOpen ? 'var(--accent)' : 'var(--text-secondary)' }}
          aria-label="German pronunciation audio settings"
          title="Audio & Pronunciation (Synthetic TTS)"
        >
          <Volume2 className="h-4 w-4" />
          <span className="hidden sm:inline tabular-nums">{audioRate}x</span>
          {!hasGermanVoice && (
            <span
              className="h-1.5 w-1.5 rounded-full bg-amber-500"
              aria-label="No German voice detected"
            />
          )}
        </button>

        <button
          type="button"
          onClick={onToggleBookmark}
          aria-pressed={isBookmarked}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs transition-colors hover:bg-black/5 dark:hover:bg-white/5"
          style={{ color: isBookmarked ? 'var(--accent)' : 'var(--text-secondary)' }}
          aria-label={isBookmarked ? 'Remove section bookmark' : 'Bookmark this section'}
          title={isBookmarked ? 'Bookmarked' : 'Bookmark section'}
        >
          <Bookmark className="h-4 w-4" fill={isBookmarked ? 'currentColor' : 'none'} />
        </button>

        <button
          type="button"
          onClick={onToggleNotes}
          aria-pressed={notesOpen}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs transition-colors hover:bg-black/5 dark:hover:bg-white/5"
          style={{ color: notesOpen ? 'var(--accent)' : 'var(--text-secondary)' }}
          aria-label="Open personal notes and bookmarks"
          title="Notes & Bookmarks"
        >
          <StickyNote className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onToggleVocab}
          aria-pressed={vocabOpen}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs transition-colors hover:bg-black/5 dark:hover:bg-white/5"
          style={{ color: vocabOpen ? 'var(--accent)' : 'var(--text-secondary)' }}
          aria-label="Open personal vocabulary and revision"
          title="Vocabulary & Revision"
        >
          <Layers className="h-4 w-4" />
          <span className="hidden sm:inline">Vocab</span>
          {vocabCount > 0 && (
            <span
              className="rounded px-1 text-[10px] tabular-nums"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-secondary)',
              }}
            >
              {vocabCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onToggleTypography}
          aria-pressed={typographyOpen}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/5"
          style={{ color: typographyOpen ? 'var(--accent)' : 'var(--text-secondary)' }}
          aria-label="Typography and theme settings"
          title="Appearance & Typography"
        >
          <Type className="h-4 w-4" />
          <span className="hidden sm:inline">Aa</span>
        </button>

        <button
          type="button"
          onClick={onToggleBackup}
          aria-pressed={backupOpen}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs transition-colors hover:bg-black/5 dark:hover:bg-white/5"
          style={{ color: backupOpen ? 'var(--accent)' : 'var(--text-secondary)' }}
          aria-label="Local persistence and backup"
          title="Local Storage & Backup"
        >
          <Database className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onToggleDistractionFree}
          aria-pressed={distractionFree}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs transition-colors hover:bg-black/5 dark:hover:bg-white/5"
          style={{ color: distractionFree ? 'var(--accent)' : 'var(--text-secondary)' }}
          aria-label={distractionFree ? 'Exit distraction-free mode' : 'Enter distraction-free reading mode'}
          title={distractionFree ? 'Exit Focus Mode' : 'Distraction-Free Mode'}
        >
          {distractionFree ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          <span className="hidden md:inline">{distractionFree ? 'Exit Focus' : 'Focus'}</span>
        </button>
      </div>
    </header>
  );
}
