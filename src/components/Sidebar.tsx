import { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
  Search,
  X,
} from 'lucide-react';
import type { BookToc, TocChapter } from '../types/book';

interface SidebarProps {
  toc: BookToc;
  activeChapterId: string;
  activeAnchor: string;
  readSections: Record<string, boolean>;
  desktopOpen: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onCollapseDesktop: () => void;
  onSelectLocation: (chapter: TocChapter, anchor: string) => void;
}

export function Sidebar({
  toc,
  activeChapterId,
  activeAnchor,
  readSections,
  desktopOpen,
  mobileOpen,
  onCloseMobile,
  onCollapseDesktop,
  onSelectLocation,
}: SidebarProps) {
  const [filter, setFilter] = useState('');
  const [expandedBooks, setExpandedBooks] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const b of toc.books) {
      initial[b.id] = b.chapters.some((c) => c.id === activeChapterId) || b.id === '04_9781118491409-pp01';
    }
    return initial;
  });
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({
    [activeChapterId]: true,
  });

  const normalizedFilter = filter.trim().toLowerCase();

  const filteredBooks = useMemo(() => {
    if (!normalizedFilter) return toc.books;
    return toc.books
      .map((book) => {
        const chapters = book.chapters
          .map((ch) => {
            const chMatch = ch.title.toLowerCase().includes(normalizedFilter);
            const matchingSections = ch.sections.filter((s) =>
              s.title.toLowerCase().includes(normalizedFilter),
            );
            if (chMatch) return ch;
            if (matchingSections.length > 0) {
              return { ...ch, sections: matchingSections };
            }
            return null;
          })
          .filter((c): c is TocChapter => c !== null);

        if (book.title.toLowerCase().includes(normalizedFilter) && chapters.length === 0) {
          return book;
        }
        return chapters.length > 0 ? { ...book, chapters } : null;
      })
      .filter((b): b is NonNullable<typeof b> => b !== null);
  }, [toc.books, normalizedFilter]);

  const toggleBook = (bookId: string) => {
    setExpandedBooks((prev) => ({ ...prev, [bookId]: !prev[bookId] }));
  };

  const toggleChapter = (chapterId: string) => {
    setExpandedChapters((prev) => ({ ...prev, [chapterId]: !prev[chapterId] }));
  };

  const navContent = (
    <aside
      aria-label="Textbook navigation"
      className="app-ui-chrome flex h-full w-60 flex-col border-r select-none"
      style={{
        backgroundColor: 'var(--bg-sidebar)',
        borderColor: 'var(--border-subtle)',
        color: 'var(--text-primary)',
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between border-b px-3 py-2.5"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <BookOpen className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
          <span className="truncate text-xs font-semibold tracking-wide uppercase">
            Contents
          </span>
        </div>
        <button
          type="button"
          onClick={onCollapseDesktop}
          className="hidden rounded p-1 transition-colors hover:opacity-75 lg:inline-flex"
          style={{ color: 'var(--text-secondary)' }}
          aria-label="Collapse navigation sidebar"
          title="Collapse sidebar"
        >
          <PanelLeftClose className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="inline-flex rounded p-1 transition-colors hover:opacity-75 lg:hidden"
          style={{ color: 'var(--text-secondary)' }}
          aria-label="Close navigation menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Filter input */}
      <div className="border-b p-2" style={{ borderColor: 'var(--border-subtle)' }}>
        <div
          className="flex items-center gap-1.5 rounded-lg border px-2 py-1.5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <Search className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--text-secondary)' }} />
          <input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter chapters..."
            aria-label="Filter chapters and sections"
            className="w-full bg-transparent text-xs outline-none"
            style={{ color: 'var(--text-primary)' }}
          />
        </div>
      </div>

      {/* Book -> Chapter -> Section tree */}
      <nav className="flex-1 overflow-y-auto px-2 py-2 space-y-1">
        {filteredBooks.map((book) => {
          const bookExpanded = normalizedFilter ? true : !!expandedBooks[book.id];
          return (
            <div key={book.id}>
              <button
                type="button"
                onClick={() => toggleBook(book.id)}
                aria-expanded={bookExpanded}
                className="flex w-full items-start gap-1.5 rounded-md px-1.5 py-1.5 text-left text-xs font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/5"
              >
                {bookExpanded ? (
                  <ChevronDown className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: 'var(--text-secondary)' }} />
                ) : (
                  <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: 'var(--text-secondary)' }} />
                )}
                <span className="leading-snug">{book.title}</span>
              </button>

              {bookExpanded && (
                <div className="ml-2 mt-0.5 space-y-0.5 border-l pl-2" style={{ borderColor: 'var(--border-subtle)' }}>
                  {book.chapters.map((ch) => {
                    const isCurrentChapter = ch.id === activeChapterId;
                    const chExpanded = normalizedFilter
                      ? true
                      : (expandedChapters[ch.id] ?? isCurrentChapter);

                    return (
                      <div key={ch.id}>
                        <div className="flex items-start gap-1">
                          {ch.sections.length > 0 ? (
                            <button
                              type="button"
                              onClick={() => toggleChapter(ch.id)}
                              aria-label={`${chExpanded ? 'Collapse' : 'Expand'} ${ch.title}`}
                              className="mt-1 rounded p-0.5 hover:bg-black/5 dark:hover:bg-white/5"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              {chExpanded ? (
                                <ChevronDown className="h-3 w-3" />
                              ) : (
                                <ChevronRight className="h-3 w-3" />
                              )}
                            </button>
                          ) : (
                            <span className="w-4 shrink-0" />
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              onSelectLocation(ch, 'a1');
                              if (ch.sections.length > 0) {
                                setExpandedChapters((prev) => ({ ...prev, [ch.id]: true }));
                              }
                            }}
                            className="flex-1 rounded-md px-1.5 py-1 text-left text-xs leading-snug transition-colors"
                            style={{
                              backgroundColor: isCurrentChapter ? 'var(--accent-soft)' : 'transparent',
                              color: isCurrentChapter
                                ? 'var(--accent)'
                                : ch.available
                                  ? 'var(--text-primary)'
                                  : 'var(--text-secondary)',
                              fontWeight: isCurrentChapter ? 600 : 400,
                              opacity: ch.available ? 1 : 0.72,
                            }}
                          >
                            <span>{ch.title}</span>
                            {!ch.available && (
                              <span
                                className="ml-1.5 inline-block rounded px-1 py-0.2 text-[10px] uppercase"
                                style={{
                                  backgroundColor: 'var(--bg-muted)',
                                  color: 'var(--text-secondary)',
                                }}
                              >
                                Phase 3
                              </span>
                            )}
                          </button>
                        </div>

                        {chExpanded && ch.sections.length > 0 && (
                          <div className="ml-4 mt-0.5 space-y-0.5">
                            {ch.sections.map((sec) => {
                              const isCurrentSec = isCurrentChapter && sec.anchor === activeAnchor;
                              const isRead = !!readSections[`${ch.id}#${sec.anchor}`];
                              return (
                                <button
                                  key={sec.id}
                                  type="button"
                                  onClick={() => onSelectLocation(ch, sec.anchor)}
                                  className="flex w-full items-start justify-between gap-1 rounded px-1.5 py-1 text-left text-[11px] leading-snug transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                                  style={{
                                    paddingLeft: sec.level === 2 ? '0.95rem' : '0.4rem',
                                    color: isCurrentSec ? 'var(--accent)' : 'var(--text-secondary)',
                                    fontWeight: isCurrentSec ? 600 : 400,
                                  }}
                                >
                                  <span className="flex-1">{sec.title}</span>
                                  {isRead && (
                                    <Check
                                      className="mt-0.5 h-3 w-3 shrink-0"
                                      style={{ color: 'var(--accent)' }}
                                      aria-label="Marked read"
                                    />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );

  return (
    <>
      {/* Desktop persistent collapsible sidebar */}
      {desktopOpen && <div className="hidden h-full shrink-0 lg:block">{navContent}</div>}

      {/* Mobile overlay drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            aria-hidden="true"
            onClick={onCloseMobile}
          />
          <div className="relative z-50 h-full">{navContent}</div>
        </div>
      )}
    </>
  );
}
