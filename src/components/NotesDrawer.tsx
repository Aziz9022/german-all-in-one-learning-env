import { useState } from 'react';
import { Bookmark, Trash2, X } from 'lucide-react';
import type { BookmarkRecord, NoteRecord } from '../types/book';

interface NotesDrawerProps {
  chapterId: string;
  anchor: string;
  sectionTitle: string;
  bookmarks: BookmarkRecord[];
  notes: NoteRecord[];
  onSaveNote: (content: string) => void;
  onDeleteNote: (id: string) => void;
  onRemoveBookmark: (id: string) => void;
  onJumpTo: (chapterId: string, anchor: string) => void;
  onClose: () => void;
}

export function NotesDrawer({
  chapterId,
  anchor,
  sectionTitle,
  bookmarks,
  notes,
  onSaveNote,
  onDeleteNote,
  onRemoveBookmark,
  onJumpTo,
  onClose,
}: NotesDrawerProps) {
  const currentNote = notes.find((n) => n.chapterId === chapterId && n.anchor === anchor);
  const [draft, setDraft] = useState(currentNote?.content ?? '');
  const [tab, setTab] = useState<'notes' | 'bookmarks'>('notes');

  return (
    <aside
      aria-label="Personal notes and bookmarks"
      className="app-ui-chrome fixed inset-0 z-40 flex h-full w-full flex-col md:static md:inset-auto md:z-auto md:w-80 md:shrink-0 md:border-l lg:w-96"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
        color: 'var(--text-primary)',
      }}
    >
      <div
        className="flex items-center justify-between border-b px-4 py-2.5"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('notes')}
            className="rounded-md px-2.5 py-1 text-xs font-semibold"
            style={{
              backgroundColor: tab === 'notes' ? 'var(--accent-soft)' : 'transparent',
              color: tab === 'notes' ? 'var(--accent)' : 'var(--text-secondary)',
            }}
          >
            Notes ({notes.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('bookmarks')}
            className="rounded-md px-2.5 py-1 text-xs font-semibold"
            style={{
              backgroundColor: tab === 'bookmarks' ? 'var(--accent-soft)' : 'transparent',
              color: tab === 'bookmarks' ? 'var(--accent)' : 'var(--text-secondary)',
            }}
          >
            Bookmarks ({bookmarks.length})
          </button>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-1 hover:opacity-75"
          style={{ color: 'var(--text-secondary)' }}
          aria-label="Close notes panel"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {tab === 'notes' ? (
          <div className="space-y-4">
            <div>
              <div className="mb-1 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                Note for: <span style={{ color: 'var(--text-primary)' }}>{sectionTitle}</span>
              </div>
              <textarea
                rows={5}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write a personal note, question, or reminder..."
                className="app-typography-root w-full rounded-lg border p-2.5 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
              <button
                type="button"
                onClick={() => onSaveNote(draft.trim())}
                className="mt-2 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                Save Note
              </button>
            </div>

            {notes.length > 0 && (
              <div className="border-t pt-3 space-y-2.5" style={{ borderColor: 'var(--border-subtle)' }}>
                <h3 className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
                  Saved Notes
                </h3>
                {notes.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-lg border p-2.5"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onJumpTo(n.chapterId, n.anchor)}
                        className="truncate text-left text-xs font-semibold underline"
                        style={{ color: 'var(--accent)' }}
                      >
                        {n.sectionTitle}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteNote(n.id)}
                        aria-label="Delete note"
                        className="rounded p-1 hover:opacity-75"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="app-typography-root whitespace-pre-wrap text-sm">{n.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {bookmarks.length === 0 ? (
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                No bookmarks yet. Click the bookmark icon in the reading bar to save any section.
              </p>
            ) : (
              bookmarks.map((bm) => (
                <div
                  key={bm.id}
                  className="flex items-start justify-between gap-2 rounded-lg border p-2.5"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onJumpTo(bm.chapterId, bm.anchor)}
                    className="flex-1 text-left"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                      <Bookmark className="h-3 w-3 shrink-0" fill="currentColor" />
                      <span>{bm.sectionTitle}</span>
                    </div>
                    <div className="mt-0.5 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                      {bm.chapterTitle}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveBookmark(bm.id)}
                    aria-label="Remove bookmark"
                    className="rounded p-1 hover:opacity-75"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
