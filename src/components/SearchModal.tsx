import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { BookToc, ChapterDocument } from '../types/book';

interface SearchModalProps {
  toc: BookToc;
  loadedChapters: Record<string, ChapterDocument>;
  onSelect: (chapterId: string, anchor: string) => void;
  onClose: () => void;
}

interface SearchResult {
  chapterId: string;
  anchor: string;
  title: string;
  context: string;
  available: boolean;
}

export function SearchModal({ toc, loadedChapters, onSelect, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];

    const titleMatches: SearchResult[] = [];
    const bodyMatches: SearchResult[] = [];
    const seen = new Set<string>();

    // 1. Search loaded full-text sections first (prioritize section title matches over body matches)
    for (const ch of Object.values(loadedChapters)) {
      for (const sec of ch.searchableSections) {
        const titleHit = sec.title.toLowerCase().includes(q);
        const idx = sec.text.toLowerCase().indexOf(q);
        if (titleHit || idx !== -1) {
          const matchIdx = idx !== -1 ? idx : 0;
          const start = Math.max(0, matchIdx - 45);
          const end = Math.min(sec.text.length, matchIdx + q.length + 85);
          const snippet =
            (start > 0 ? '...' : '') +
            sec.text.slice(start, end) +
            (end < sec.text.length ? '...' : '');
          const key = `${ch.id}#${sec.anchor}`;
          seen.add(key);
          const secLabel = sec.title === ch.title ? 'Chapter Overview' : sec.title;
          const item: SearchResult = {
            chapterId: ch.id,
            anchor: sec.anchor,
            title: `${ch.title} — ${secLabel}`,
            context: snippet,
            available: true,
          };
          if (titleHit) {
            titleMatches.push(item);
          } else {
            bodyMatches.push(item);
          }
        }
      }
    }

    const out: SearchResult[] = [...titleMatches, ...bodyMatches];

    // 2. Search TOC headings across all 5 books
    for (const book of toc.books) {
      for (const ch of book.chapters) {
        if (ch.title.toLowerCase().includes(q)) {
          const key = `${ch.id}#a1`;
          if (!seen.has(key)) {
            seen.add(key);
            out.push({
              chapterId: ch.id,
              anchor: 'a1',
              title: ch.title,
              context: `${book.title}${ch.available ? '' : ' (pending Phase 3 extraction)'}`,
              available: ch.available,
            });
          }
        }
        for (const sec of ch.sections) {
          if (sec.title.toLowerCase().includes(q)) {
            const key = `${ch.id}#${sec.anchor}`;
            if (!seen.has(key)) {
              seen.add(key);
              out.push({
                chapterId: ch.id,
                anchor: sec.anchor,
                title: sec.title,
                context: `${ch.title}${ch.available ? '' : ' (pending Phase 3 extraction)'}`,
                available: ch.available,
              });
            }
          }
        }
      }
    }

    return out.slice(0, 35);
  }, [query, loadedChapters, toc.books]);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-16">
      <div
        role="dialog"
        aria-label="Search within book"
        className="app-ui-chrome flex max-h-[75vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-primary)',
        }}
      >
        <div
          className="flex items-center gap-2 border-b px-3.5 py-2.5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--text-secondary)' }} />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search German words, grammar terms, or chapter headings..."
            className="flex-1 bg-transparent text-sm outline-none"
            style={{ color: 'var(--text-primary)' }}
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 hover:opacity-75"
            style={{ color: 'var(--text-secondary)' }}
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {query.trim().length < 2 ? (
            <p className="p-4 text-xs" style={{ color: 'var(--text-secondary)' }}>
              Type at least 2 characters to search across loaded sample chapters and the full textbook index.
            </p>
          ) : results.length === 0 ? (
            <p className="p-4 text-xs" style={{ color: 'var(--text-secondary)' }}>
              No matches found for &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <div className="space-y-1">
              {results.map((r) => (
                <button
                  key={`${r.chapterId}#${r.anchor}`}
                  type="button"
                  onClick={() => {
                    onSelect(r.chapterId, r.anchor);
                    onClose();
                  }}
                  className="w-full rounded-lg px-3 py-2 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                >
                  <div className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                    {r.title}
                  </div>
                  <div className="mt-0.5 text-xs line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                    {r.context}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
