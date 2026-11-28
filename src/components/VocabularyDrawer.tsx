import { useMemo, useState } from 'react';
import { BookOpen, RotateCcw, Trash2, Volume2, X } from 'lucide-react';
import type { SavedSentenceItem, SavedVocabItem } from '../types/book';
import type { SpeechControllerState } from '../hooks/useSpeech';
import { isSrsDue } from '../utils/srs';

interface VocabularyDrawerProps {
  vocab: SavedVocabItem[];
  sentences: SavedSentenceItem[];
  speech: SpeechControllerState;
  onUpdateVocabNote: (id: string, note: string) => void;
  onDeleteVocab: (id: string) => void;
  onDeleteSentence: (id: string) => void;
  onReviewVocab: (id: string, outcome: 'again' | 'good' | 'easy') => void;
  onReviewSentence: (id: string, outcome: 'again' | 'good' | 'easy') => void;
  onJumpToSource: (chapterId: string, anchor: string) => void;
  onClose: () => void;
}

type DrawerMode = 'saved' | 'revise';
type ReviseMode = 'de-en' | 'en-de' | 'incorrect' | 'sentences';

export function VocabularyDrawer({
  vocab,
  sentences,
  speech,
  onUpdateVocabNote,
  onDeleteVocab,
  onDeleteSentence,
  onReviewVocab,
  onReviewSentence,
  onJumpToSource,
  onClose,
}: VocabularyDrawerProps) {
  const [mode, setMode] = useState<DrawerMode>('saved');
  const [savedTab, setSavedTab] = useState<'words' | 'sentences'>('words');
  const [reviseMode, setReviseMode] = useState<ReviseMode>('de-en');
  const [cardIndex, setCardIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [typedRecall, setTypedRecall] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const dueVocabCount = vocab.filter((v) => isSrsDue(v.srs)).length;
  const incorrectVocab = useMemo(
    () => vocab.filter((v) => v.srs.lapses > 0 || v.srs.lastOutcome === 'again'),
    [vocab],
  );

  const reviewQueue = useMemo(() => {
    if (reviseMode === 'sentences') {
      return [...sentences].sort(
        (a, b) => new Date(a.srs.dueAt).getTime() - new Date(b.srs.dueAt).getTime(),
      );
    }
    const base = reviseMode === 'incorrect' ? incorrectVocab : vocab;
    return [...base].sort(
      (a, b) => new Date(a.srs.dueAt).getTime() - new Date(b.srs.dueAt).getTime(),
    );
  }, [reviseMode, vocab, incorrectVocab, sentences]);

  const currentCard =
    reviewQueue.length > 0 ? reviewQueue[cardIndex % reviewQueue.length] : null;

  const handleGrade = (outcome: 'again' | 'good' | 'easy') => {
    if (!currentCard) return;
    if (reviseMode === 'sentences') {
      onReviewSentence(currentCard.id, outcome);
    } else {
      onReviewVocab(currentCard.id, outcome);
    }
    setRevealed(false);
    setTypedRecall('');
    setCardIndex((i) => i + 1);
  };

  return (
    <aside
      aria-label="Personal vocabulary and revision"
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
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setMode('saved')}
            className="rounded-md px-2.5 py-1 text-xs font-semibold"
            style={{
              backgroundColor: mode === 'saved' ? 'var(--accent-soft)' : 'transparent',
              color: mode === 'saved' ? 'var(--accent)' : 'var(--text-secondary)',
            }}
          >
            Saved ({vocab.length + sentences.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('revise');
              setRevealed(false);
              setCardIndex(0);
            }}
            className="rounded-md px-2.5 py-1 text-xs font-semibold"
            style={{
              backgroundColor: mode === 'revise' ? 'var(--accent-soft)' : 'transparent',
              color: mode === 'revise' ? 'var(--accent)' : 'var(--text-secondary)',
            }}
          >
            Revise{dueVocabCount > 0 ? ` (${dueVocabCount} due)` : ''}
          </button>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-1 hover:opacity-75"
          style={{ color: 'var(--text-secondary)' }}
          aria-label="Close vocabulary drawer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="app-typography-root flex-1 overflow-y-auto p-4 space-y-3">
        {mode === 'saved' ? (
          <>
            <div className="app-ui-chrome flex gap-1.5">
              <button
                type="button"
                onClick={() => setSavedTab('words')}
                className="rounded border px-2.5 py-1 text-xs font-medium"
                style={{
                  borderColor: savedTab === 'words' ? 'var(--accent)' : 'var(--border-subtle)',
                  color: savedTab === 'words' ? 'var(--accent)' : 'var(--text-secondary)',
                }}
              >
                Words ({vocab.length})
              </button>
              <button
                type="button"
                onClick={() => setSavedTab('sentences')}
                className="rounded border px-2.5 py-1 text-xs font-medium"
                style={{
                  borderColor: savedTab === 'sentences' ? 'var(--accent)' : 'var(--border-subtle)',
                  color: savedTab === 'sentences' ? 'var(--accent)' : 'var(--text-secondary)',
                }}
              >
                Sentences ({sentences.length})
              </button>
            </div>

            {savedTab === 'words' ? (
              vocab.length === 0 ? (
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  No saved words yet. Click any German word in the textbook and press &ldquo;Save Word&rdquo;.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {vocab.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-lg border p-3 space-y-1.5"
                      style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold">
                            {item.article ? <span style={{ color: 'var(--accent)' }}>{item.article} </span> : null}
                            {item.german}
                          </div>
                          <div className="text-sm">{item.english}</div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              speech.speakItem(item.article ? `${item.article} ${item.german}` : item.german)
                            }
                            aria-label={`Pronounce ${item.german}`}
                            className="rounded p-1 hover:opacity-75"
                            style={{ color: 'var(--accent)' }}
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteVocab(item.id)}
                            aria-label={`Remove ${item.german}`}
                            className="rounded p-1 hover:opacity-75"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {item.exampleSentence && (
                        <div className="text-xs italic" style={{ color: 'var(--text-secondary)' }}>
                          &ldquo;{item.exampleSentence}&rdquo;
                        </div>
                      )}

                      {editingNoteId === item.id ? (
                        <div className="space-y-1 pt-1">
                          <input
                            type="text"
                            value={noteDraft}
                            onChange={(e) => setNoteDraft(e.target.value)}
                            placeholder="Personal note..."
                            className="w-full rounded border px-2 py-1 text-xs"
                            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                          />
                          <div className="app-ui-chrome flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onUpdateVocabNote(item.id, noteDraft.trim());
                                setEditingNoteId(null);
                              }}
                              className="rounded px-2 py-0.5 text-[11px] font-semibold text-white"
                              style={{ backgroundColor: 'var(--accent)' }}
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingNoteId(null)}
                              className="rounded border px-2 py-0.5 text-[11px]"
                              style={{ borderColor: 'var(--border-subtle)' }}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="app-ui-chrome flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                          <button
                            type="button"
                            onClick={() => onJumpToSource(item.sourceChapterId, item.sourceSectionAnchor)}
                            className="inline-flex items-center gap-1 underline"
                            style={{ color: 'var(--accent)' }}
                          >
                            <BookOpen className="h-3 w-3" />
                            {item.sourceLabel}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingNoteId(item.id);
                              setNoteDraft(item.notes);
                            }}
                            className="underline"
                          >
                            {item.notes ? 'Edit note' : 'Add note'}
                          </button>
                        </div>
                      )}
                      {item.notes && editingNoteId !== item.id && (
                        <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                          Note: {item.notes}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )
            ) : sentences.length === 0 ? (
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                No saved sentences yet. Click any German sentence or dialogue line and press &ldquo;Save Sentence&rdquo;.
              </p>
            ) : (
              <div className="space-y-2.5">
                {sentences.map((s) => (
                  <div
                    key={s.id}
                    className="rounded-lg border p-3 space-y-1.5"
                    style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-bold leading-snug">{s.german}</div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => speech.speakItem(s.german)}
                          aria-label={`Pronounce ${s.german}`}
                          className="rounded p-1 hover:opacity-75"
                          style={{ color: 'var(--accent)' }}
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteSentence(s.id)}
                          aria-label="Delete saved sentence"
                          className="rounded p-1 hover:opacity-75"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="text-sm italic">{s.english}</div>
                    <button
                      type="button"
                      onClick={() => onJumpToSource(s.sourceChapterId, s.sourceSectionAnchor)}
                      className="app-ui-chrome inline-flex items-center gap-1 text-[11px] underline"
                      style={{ color: 'var(--accent)' }}
                    >
                      <BookOpen className="h-3 w-3" />
                      {s.sourceLabel}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          /* Revision Mode */
          <div className="space-y-3">
            <div className="app-ui-chrome grid grid-cols-2 gap-1.5">
              {(
                [
                  ['de-en', 'German → English'],
                  ['en-de', 'English → German'],
                  ['incorrect', `Needs Review (${incorrectVocab.length})`],
                  ['sentences', `Sentences (${sentences.length})`],
                ] as const
              ).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setReviseMode(m);
                    setCardIndex(0);
                    setRevealed(false);
                    setTypedRecall('');
                  }}
                  className="rounded border px-2 py-1.5 text-[11px] font-medium"
                  style={{
                    borderColor: reviseMode === m ? 'var(--accent)' : 'var(--border-subtle)',
                    backgroundColor: reviseMode === m ? 'var(--accent-soft)' : 'transparent',
                    color: reviseMode === m ? 'var(--accent)' : 'var(--text-secondary)',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            {!currentCard ? (
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {reviseMode === 'incorrect'
                  ? 'No previously incorrect vocabulary items right now.'
                  : 'Save words or sentences from the textbook first to practise recall here.'}
              </p>
            ) : (
              <div
                className="rounded-xl border p-4 space-y-3"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="app-ui-chrome flex items-center justify-between text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  <span>
                    Card {(cardIndex % reviewQueue.length) + 1} of {reviewQueue.length}
                  </span>
                  <span>
                    {currentCard.srs.intervalDays > 0
                      ? `Interval: ${currentCard.srs.intervalDays}d`
                      : 'Due now'}
                  </span>
                </div>

                {reviseMode === 'en-de' ? (
                  <div className="space-y-2">
                    <div className="text-base font-bold">{currentCard.english}</div>
                    <input
                      type="text"
                      value={typedRecall}
                      onChange={(e) => setTypedRecall(e.target.value)}
                      placeholder="Type the German word (with article if noun)..."
                      className="w-full rounded border px-2.5 py-1.5 text-sm"
                      style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                    />
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-lg font-bold">
                      {'article' in currentCard && currentCard.article
                        ? `${currentCard.article} `
                        : ''}
                      {currentCard.german}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        speech.speakItem(
                          'article' in currentCard && currentCard.article
                            ? `${currentCard.article} ${currentCard.german}`
                            : currentCard.german,
                        )
                      }
                      aria-label="Listen to German prompt"
                      className="rounded p-1 hover:opacity-75"
                      style={{ color: 'var(--accent)' }}
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                )}

                {!revealed ? (
                  <button
                    type="button"
                    onClick={() => setRevealed(true)}
                    className="app-ui-chrome w-full rounded-lg py-2 text-xs font-semibold text-white"
                    style={{ backgroundColor: 'var(--accent)' }}
                  >
                    Show Answer
                  </button>
                ) : (
                  <div className="space-y-3 border-t pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
                    {reviseMode === 'en-de' ? (
                      <div className="text-base font-bold" style={{ color: 'var(--accent)' }}>
                        {'article' in currentCard && currentCard.article
                          ? `${currentCard.article} `
                          : ''}
                        {currentCard.german}
                      </div>
                    ) : (
                      <div className="text-sm font-medium">{currentCard.english}</div>
                    )}

                    {'wordBreakdown' in currentCard && currentCard.wordBreakdown.length > 0 && (
                      <div className="text-xs space-y-0.5" style={{ color: 'var(--text-secondary)' }}>
                        {currentCard.wordBreakdown.map((b, i) => (
                          <div key={i}>
                            <strong>{b.token}</strong> = {b.meaning ?? '?'} ({b.pos})
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="app-ui-chrome">
                      <span className="mb-1.5 block text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                        How well did you recall it?
                      </span>
                      <div className="grid grid-cols-3 gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleGrade('again')}
                          className="rounded border py-1.5 text-xs font-semibold"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
                          <RotateCcw className="mx-auto mb-0.5 h-3 w-3" />
                          Again
                        </button>
                        <button
                          type="button"
                          onClick={() => handleGrade('good')}
                          className="rounded border py-1.5 text-xs font-semibold"
                          style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}
                        >
                          Good
                        </button>
                        <button
                          type="button"
                          onClick={() => handleGrade('easy')}
                          className="rounded border py-1.5 text-xs font-semibold"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
                          Easy
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
