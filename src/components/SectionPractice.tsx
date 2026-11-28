import { useState } from 'react';
import { BookOpen, CheckCircle2, RotateCcw, Volume2, XCircle } from 'lucide-react';
import type {
  ConceptMasteryStatus,
  ExerciseAttemptRecord,
  ExerciseItem,
} from '../types/book';
import type { SpeechControllerState } from '../hooks/useSpeech';
import { masteryStatusLabel } from '../utils/srs';

interface SectionPracticeProps {
  chapterTitle: string;
  exercises: ExerciseItem[];
  attemptsMap: Record<string, ExerciseAttemptRecord>;
  masteryStatus: ConceptMasteryStatus;
  speech: SpeechControllerState;
  onRecordAttempt: (exercise: ExerciseItem, isCorrect: boolean) => void;
  onOpenGrammarTopic: (topicId: string) => void;
}

function normalizeAnswer(val: string): string {
  return val.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function SectionPractice({
  chapterTitle,
  exercises,
  attemptsMap,
  masteryStatus,
  speech,
  onRecordAttempt,
  onOpenGrammarTopic,
}: SectionPracticeProps) {
  const [expanded, setExpanded] = useState(true);
  const [selectedChoices, setSelectedChoices] = useState<Record<string, string>>({});
  const [textInputs, setTextInputs] = useState<Record<string, string>>({});
  const [orderedTokens, setOrderedTokens] = useState<Record<string, string[]>>({});
  const [matchState, setMatchState] = useState<
    Record<string, { selectedDe: string | null; pairs: Record<string, string> }>
  >({});
  const [feedback, setFeedback] = useState<
    Record<string, { submitted: boolean; isCorrect: boolean; userAnswer: string }>
  >({});

  if (exercises.length === 0) return null;

  const submitChoice = (ex: ExerciseItem, choice: string) => {
    const isCorrect = ex.acceptedAnswers.some(
      (a) => normalizeAnswer(a) === normalizeAnswer(choice),
    );
    setSelectedChoices((prev) => ({ ...prev, [ex.id]: choice }));
    setFeedback((prev) => ({
      ...prev,
      [ex.id]: { submitted: true, isCorrect, userAnswer: choice },
    }));
    onRecordAttempt(ex, isCorrect);
  };

  const submitText = (ex: ExerciseItem) => {
    const raw = (textInputs[ex.id] ?? '').trim();
    if (!raw) return;
    const isCorrect = ex.acceptedAnswers.some(
      (a) => normalizeAnswer(a) === normalizeAnswer(raw),
    );
    setFeedback((prev) => ({
      ...prev,
      [ex.id]: { submitted: true, isCorrect, userAnswer: raw },
    }));
    onRecordAttempt(ex, isCorrect);
  };

  const submitOrder = (ex: ExerciseItem) => {
    const built = (orderedTokens[ex.id] ?? []).join(' ');
    if (!built) return;
    const isCorrect = ex.acceptedAnswers.some(
      (a) => normalizeAnswer(a) === normalizeAnswer(built),
    );
    setFeedback((prev) => ({
      ...prev,
      [ex.id]: { submitted: true, isCorrect, userAnswer: built },
    }));
    onRecordAttempt(ex, isCorrect);
  };

  const submitMatch = (ex: ExerciseItem) => {
    const st = matchState[ex.id];
    const pairs = ex.matchPairs ?? [];
    if (!st || Object.keys(st.pairs).length < pairs.length) return;
    const allCorrect = pairs.every((p) => st.pairs[p.german] === p.english);
    const summary = pairs.map((p) => `${p.german} → ${st.pairs[p.german] ?? '?'}`).join('; ');
    setFeedback((prev) => ({
      ...prev,
      [ex.id]: { submitted: true, isCorrect: allCorrect, userAnswer: summary },
    }));
    onRecordAttempt(ex, allCorrect);
  };

  const resetExercise = (exId: string) => {
    setSelectedChoices((prev) => {
      const next = { ...prev };
      delete next[exId];
      return next;
    });
    setTextInputs((prev) => ({ ...prev, [exId]: '' }));
    setOrderedTokens((prev) => ({ ...prev, [exId]: [] }));
    setMatchState((prev) => ({ ...prev, [exId]: { selectedDe: null, pairs: {} } }));
    setFeedback((prev) => {
      const next = { ...prev };
      delete next[exId];
      return next;
    });
  };

  return (
    <section
      aria-label="Practice and verify understanding"
      className="app-typography-root mx-auto mt-8 rounded-xl border p-5 sm:p-7"
      style={{
        maxWidth: 'var(--reader-max-width)',
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
        color: 'var(--text-primary)',
      }}
    >
      <div className="app-ui-chrome flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
        <div>
          <h2 className="text-base font-bold" style={{ color: 'var(--accent)' }}>
            Check Your Understanding
          </h2>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {chapterTitle} · Status:{' '}
            <strong style={{ color: 'var(--text-primary)' }}>
              {masteryStatusLabel(masteryStatus)}
            </strong>
          </p>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="rounded-lg border px-2.5 py-1 text-xs font-medium"
          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
        >
          {expanded ? 'Hide Practice' : `Show Practice (${exercises.length})`}
        </button>
      </div>

      {expanded && (
        <div className="mt-5 space-y-6">
          {exercises.map((ex, idx) => {
            const fb = feedback[ex.id];
            const prevRec = attemptsMap[ex.id];
            const wrongReason =
              fb && !fb.isCorrect
                ? ex.mistakeGuide.wrongChoiceReasons?.[fb.userAnswer] ??
                  ex.mistakeGuide.whyIncorrect
                : null;

            return (
              <div
                key={ex.id}
                className="rounded-xl border p-4 space-y-3"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="app-ui-chrome flex flex-wrap items-center justify-between gap-2 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  <span className="uppercase tracking-wide font-semibold">
                    Exercise {idx + 1} of {exercises.length} · {ex.format.replace('_', ' ')}
                  </span>
                  {prevRec && prevRec.attempts > 0 && (
                    <span>
                      Past attempts: {prevRec.correctCount}/{prevRec.attempts} correct
                    </span>
                  )}
                </div>

                <p className="font-medium leading-snug">{ex.prompt}</p>

                {ex.germanContext && (
                  <p className="rounded border-l-2 pl-3 text-sm italic" style={{ borderColor: 'var(--accent)', color: 'var(--text-secondary)' }}>
                    {ex.germanContext}
                  </p>
                )}

                {ex.format === 'listening_tts' && ex.ttsText && (
                  <div className="app-ui-chrome flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => speech.speakItem(ex.ttsText!)}
                      className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold"
                      style={{
                        borderColor: 'var(--accent)',
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent)',
                      }}
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      Listen to German Prompt
                    </button>
                    <button
                      type="button"
                      onClick={() => speech.speakItem(ex.ttsText!, { rateOverride: 0.75 })}
                      className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    >
                      Slow (0.75x)
                    </button>
                  </div>
                )}

                {/* Multiple choice / Article ID / Error correction / Listening */}
                {ex.options && (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {ex.options.map((opt) => {
                      const picked = selectedChoices[ex.id] === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => submitChoice(ex, opt)}
                          className="rounded-lg border px-3 py-2 text-left text-sm transition-colors hover:opacity-90"
                          style={{
                            borderColor: picked ? 'var(--accent)' : 'var(--border-subtle)',
                            backgroundColor: picked ? 'var(--accent-soft)' : 'var(--bg-surface)',
                          }}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Fill in blank / Verb conjugation */}
                {(ex.format === 'fill_blank' || ex.format === 'verb_conjugation') && (
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={textInputs[ex.id] ?? ''}
                        onChange={(e) =>
                          setTextInputs((prev) => ({ ...prev, [ex.id]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') submitText(ex);
                        }}
                        placeholder="Type your German answer..."
                        aria-label={`Answer for exercise ${idx + 1}`}
                        className="flex-1 min-w-[180px] rounded-lg border px-3 py-1.5 text-sm outline-none"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => submitText(ex)}
                        className="app-ui-chrome rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white"
                        style={{ backgroundColor: 'var(--accent)' }}
                      >
                        Check Answer
                      </button>
                    </div>
                    <div className="app-ui-chrome flex items-center gap-1 text-xs">
                      <span style={{ color: 'var(--text-secondary)' }}>Insert:</span>
                      {['ä', 'ö', 'ü', 'ß'].map((ch) => (
                        <button
                          key={ch}
                          type="button"
                          onClick={() =>
                            setTextInputs((prev) => ({
                              ...prev,
                              [ex.id]: (prev[ex.id] ?? '') + ch,
                            }))
                          }
                          className="rounded border px-2 py-0.5 text-xs font-medium"
                          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
                        >
                          {ch}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sentence ordering */}
                {ex.format === 'sentence_order' && ex.scrambledTokens && (
                  <div className="space-y-2.5">
                    <div
                      className="min-h-10 rounded-lg border border-dashed p-2 flex flex-wrap gap-1.5"
                      style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
                    >
                      {(orderedTokens[ex.id] ?? []).length === 0 ? (
                        <span className="text-xs italic" style={{ color: 'var(--text-secondary)' }}>
                          Click the words below in order to build the German sentence...
                        </span>
                      ) : (
                        (orderedTokens[ex.id] ?? []).map((tok, tIdx) => (
                          <button
                            key={`${tok}-${tIdx}`}
                            type="button"
                            onClick={() =>
                              setOrderedTokens((prev) => ({
                                ...prev,
                                [ex.id]: (prev[ex.id] ?? []).filter((_, i) => i !== tIdx),
                              }))
                            }
                            className="rounded-md border px-2.5 py-1 text-sm font-medium"
                            style={{
                              borderColor: 'var(--accent)',
                              backgroundColor: 'var(--accent-soft)',
                              color: 'var(--accent)',
                            }}
                          >
                            {tok}
                          </button>
                        ))
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {ex.scrambledTokens.map((tok, tIdx) => {
                        const usedCount = (orderedTokens[ex.id] ?? []).filter((t) => t === tok).length;
                        const totalCount = ex.scrambledTokens!.filter((t) => t === tok).length;
                        const disabled = usedCount >= totalCount;
                        return (
                          <button
                            key={`${tok}-${tIdx}`}
                            type="button"
                            disabled={disabled}
                            onClick={() =>
                              setOrderedTokens((prev) => ({
                                ...prev,
                                [ex.id]: [...(prev[ex.id] ?? []), tok],
                              }))
                            }
                            className="rounded-md border px-2.5 py-1 text-sm disabled:opacity-35"
                            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
                          >
                            {tok}
                          </button>
                        );
                      })}
                    </div>
                    <div className="app-ui-chrome flex gap-2">
                      <button
                        type="button"
                        onClick={() => submitOrder(ex)}
                        className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
                        style={{ backgroundColor: 'var(--accent)' }}
                      >
                        Check Sentence
                      </button>
                      <button
                        type="button"
                        onClick={() => resetExercise(ex.id)}
                        className="rounded-lg border px-2.5 py-1.5 text-xs"
                        style={{ borderColor: 'var(--border-subtle)' }}
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                )}

                {/* Word matching */}
                {ex.format === 'word_match' && ex.matchPairs && (
                  <div className="space-y-2.5">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <span className="app-ui-chrome text-[11px] font-semibold uppercase" style={{ color: 'var(--text-secondary)' }}>
                          German
                        </span>
                        {ex.matchPairs.map((pair) => {
                          const st = matchState[ex.id] ?? { selectedDe: null, pairs: {} };
                          const isSelected = st.selectedDe === pair.german;
                          const matchedEn = st.pairs[pair.german];
                          return (
                            <button
                              key={pair.german}
                              type="button"
                              onClick={() =>
                                setMatchState((prev) => ({
                                  ...prev,
                                  [ex.id]: {
                                    selectedDe: pair.german,
                                    pairs: prev[ex.id]?.pairs ?? {},
                                  },
                                }))
                              }
                              className="flex w-full items-center justify-between rounded-lg border px-3 py-1.5 text-left text-sm"
                              style={{
                                borderColor: isSelected ? 'var(--accent)' : 'var(--border-subtle)',
                                backgroundColor: isSelected ? 'var(--accent-soft)' : 'var(--bg-surface)',
                              }}
                            >
                              <span className="font-bold">{pair.german}</span>
                              {matchedEn && (
                                <span className="text-xs italic" style={{ color: 'var(--accent)' }}>
                                  → {matchedEn}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                      <div className="space-y-1.5">
                        <span className="app-ui-chrome text-[11px] font-semibold uppercase" style={{ color: 'var(--text-secondary)' }}>
                          English (click German, then English)
                        </span>
                        {[...ex.matchPairs]
                          .sort((a, b) => a.english.localeCompare(b.english))
                          .map((pair) => (
                            <button
                              key={pair.english}
                              type="button"
                              onClick={() => {
                                const curr = matchState[ex.id] ?? { selectedDe: null, pairs: {} };
                                if (!curr.selectedDe) return;
                                setMatchState((prev) => ({
                                  ...prev,
                                  [ex.id]: {
                                    selectedDe: null,
                                    pairs: {
                                      ...(prev[ex.id]?.pairs ?? {}),
                                      [curr.selectedDe!]: pair.english,
                                    },
                                  },
                                }));
                              }}
                              className="w-full rounded-lg border px-3 py-1.5 text-left text-sm"
                              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
                            >
                              {pair.english}
                            </button>
                          ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => submitMatch(ex)}
                      disabled={
                        Object.keys(matchState[ex.id]?.pairs ?? {}).length < ex.matchPairs.length
                      }
                      className="app-ui-chrome rounded-lg px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-45"
                      style={{ backgroundColor: 'var(--accent)' }}
                    >
                      Check Matches
                    </button>
                  </div>
                )}

                {/* Feedback & 5-Part Mistake Explanation (Section 10.2) */}
                {fb?.submitted && (
                  <div
                    role="status"
                    className="rounded-lg border p-3.5 text-xs space-y-2"
                    style={{
                      backgroundColor: fb.isCorrect ? 'var(--accent-soft)' : 'var(--bg-surface)',
                      borderColor: fb.isCorrect ? 'var(--accent)' : 'var(--border-subtle)',
                    }}
                  >
                    {fb.isCorrect ? (
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="inline-flex items-center gap-1.5 text-sm font-bold" style={{ color: 'var(--accent)' }}>
                            <CheckCircle2 className="h-4 w-4" />
                            Correct: {ex.displayAnswer}
                          </div>
                          <p style={{ color: 'var(--text-secondary)' }}>
                            <strong>Rule:</strong> {ex.mistakeGuide.grammarRule}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => resetExercise(ex.id)}
                          className="app-ui-chrome inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px]"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
                          <RotateCcw className="h-3 w-3" /> Retry
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-red-600 dark:text-red-400">
                            <XCircle className="h-4 w-4" />
                            Not quite — let&apos;s look at why
                          </span>
                          <button
                            type="button"
                            onClick={() => resetExercise(ex.id)}
                            className="app-ui-chrome inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px]"
                            style={{ borderColor: 'var(--border-subtle)' }}
                          >
                            <RotateCcw className="h-3 w-3" /> Try again
                          </button>
                        </div>
                        <p>
                          <strong>1. Correct answer:</strong>{' '}
                          <span style={{ color: 'var(--accent)' }} className="font-semibold">
                            {ex.displayAnswer}
                          </span>
                        </p>
                        <p>
                          <strong>2. Why your answer didn&apos;t fit:</strong> {wrongReason}
                        </p>
                        <p>
                          <strong>3. Grammar rule:</strong> {ex.mistakeGuide.grammarRule}
                        </p>
                        <p>
                          <strong>4. How to spot it next time:</strong> {ex.mistakeGuide.howToIdentify}
                        </p>
                        <p>
                          <strong>5. Another example:</strong>{' '}
                          <span className="font-semibold">{ex.mistakeGuide.extraExample.german}</span>{' '}
                          <span className="italic">({ex.mistakeGuide.extraExample.english})</span>
                        </p>
                        {ex.grammarTopicId && (
                          <button
                            type="button"
                            onClick={() => onOpenGrammarTopic(ex.grammarTopicId!)}
                            className="app-ui-chrome mt-1 inline-flex items-center gap-1 font-semibold underline"
                            style={{ color: 'var(--accent)' }}
                          >
                            <BookOpen className="h-3.5 w-3.5" />
                            Review full grammar explanation
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
