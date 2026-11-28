import { useState } from 'react';
import { BookmarkCheck, BookmarkPlus, BookOpen, ChevronDown, ChevronRight, HelpCircle, Play, Volume2, X } from 'lucide-react';
import type {
  GermanSegment,
  LexiconEntry,
  SpeechRate,
  VerbEntry,
  WordBreakdownToken,
} from '../types/book';
import { GRAMMAR_TOPICS } from '../data/grammarTopics';
import type { SpeechControllerState } from '../hooks/useSpeech';

export type ContextualSelection =
  | { kind: 'segment'; segment: GermanSegment }
  | {
      kind: 'word';
      word: string;
      entry: LexiconEntry | null;
      verb: VerbEntry | null;
      tokenInfo: WordBreakdownToken;
      sourceSentence?: string;
    };

interface ContextualPanelProps {
  selection: ContextualSelection;
  speech: SpeechControllerState;
  isSavedWord: (german: string) => boolean;
  isSavedSentence: (german: string) => boolean;
  onSaveWord: (selection: Extract<ContextualSelection, { kind: 'word' }>) => void;
  onSaveSentence: (segment: GermanSegment) => void;
  onSelectWord: (word: string, sourceSentence?: string) => void;
  onOpenGrammarTopic: (topicId: string) => void;
  onJumpToLocation: (chapterId: string, anchor: string) => void;
  onClose: () => void;
}

function provenanceBadge(prov: string): { label: string; tone: string } {
  switch (prov) {
    case 'textbook':
    case 'Appendix B':
    case 'Appendix C':
    case 'Appendix A':
      return { label: 'Textbook', tone: 'var(--accent)' };
    case 'textbook_crossref':
      return { label: 'Textbook cross-ref', tone: 'var(--accent)' };
    case 'generated':
    case 'morphology+lexicon':
      return { label: 'App-generated · Needs review', tone: 'var(--text-secondary)' };
    case 'grammar_core':
      return { label: 'Grammar rule', tone: 'var(--accent)' };
    default:
      return { label: 'Needs review', tone: 'var(--text-secondary)' };
  }
}

export function ContextualPanel({
  selection,
  speech,
  isSavedWord,
  isSavedSentence,
  onSaveWord,
  onSaveSentence,
  onSelectWord,
  onOpenGrammarTopic,
  onJumpToLocation,
  onClose,
}: ContextualPanelProps) {
  const [deeperOpen, setDeeperOpen] = useState(false);

  const speak = (text: string, rateOverride?: SpeechRate, segId?: string | null) => {
    speech.speakItem(text, { segId, rateOverride });
  };

  return (
    <aside
      aria-label="Contextual German explanation"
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
        <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--accent)' }}>
          {selection.kind === 'segment' ? 'Contextual Breakdown' : 'Word Lookup'}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-1 hover:opacity-75"
          style={{ color: 'var(--text-secondary)' }}
          aria-label="Close contextual panel"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="app-typography-root flex-1 overflow-y-auto p-4 space-y-4">
        {selection.kind === 'segment' ? (
          <SegmentView
            segment={selection.segment}
            deeperOpen={deeperOpen}
            saved={isSavedSentence(selection.segment.german)}
            onSaveSentence={() => onSaveSentence(selection.segment)}
            onToggleDeeper={() => setDeeperOpen((v) => !v)}
            onSelectWord={(w) => onSelectWord(w, selection.segment.german)}
            onOpenGrammarTopic={onOpenGrammarTopic}
            onPlay={(rate) => speak(selection.segment.german, rate, selection.segment.id)}
          />
        ) : (
          <WordView
            selection={selection}
            saved={isSavedWord(selection.entry?.german ?? selection.word)}
            onSaveWord={() => onSaveWord(selection)}
            onOpenGrammarTopic={onOpenGrammarTopic}
            onJumpToLocation={onJumpToLocation}
            onPlay={(rate) =>
              speak(
                selection.entry?.article
                  ? `${selection.entry.article} ${selection.entry.german}`
                  : selection.word,
                rate,
              )
            }
          />
        )}
      </div>
    </aside>
  );
}

function SegmentView({
  segment,
  deeperOpen,
  saved,
  onSaveSentence,
  onToggleDeeper,
  onSelectWord,
  onOpenGrammarTopic,
  onPlay,
}: {
  segment: GermanSegment;
  deeperOpen: boolean;
  saved: boolean;
  onSaveSentence: () => void;
  onToggleDeeper: () => void;
  onSelectWord: (word: string) => void;
  onOpenGrammarTopic: (topicId: string) => void;
  onPlay: (rate?: SpeechRate) => void;
}) {
  const translation = segment.textbookTranslation ?? segment.appTranslation;
  const badge = provenanceBadge(segment.translationProvenance);
  const linkedTopics = GRAMMAR_TOPICS.filter((t) => segment.grammarRefs.includes(t.id));

  return (
    <>
      <div>
        <div className="mb-1 flex items-center justify-between gap-2">
          <span className="app-ui-chrome text-[11px] uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
            {segment.contentType.replace('_', ' ')}
          </span>
          <span
            className="app-ui-chrome rounded px-1.5 py-0.5 text-[10px] font-semibold"
            style={{ backgroundColor: 'var(--bg-muted)', color: badge.tone }}
          >
            {badge.label}
          </span>
        </div>

        <div className="text-lg font-bold leading-snug">{segment.german}</div>

        <div className="app-ui-chrome mt-2 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onPlay()}
            className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold"
            style={{
              borderColor: 'var(--accent)',
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent)',
            }}
          >
            <Volume2 className="h-3.5 w-3.5" />
            Listen
          </button>
          <button
            type="button"
            onClick={() => onPlay(0.75)}
            className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          >
            <Play className="h-3 w-3" />
            Slow (0.75x)
          </button>
          <button
            type="button"
            onClick={onSaveSentence}
            className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium"
            style={{
              borderColor: saved ? 'var(--accent)' : 'var(--border-subtle)',
              color: saved ? 'var(--accent)' : 'var(--text-primary)',
            }}
          >
            {saved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <BookmarkPlus className="h-3.5 w-3.5" />}
            {saved ? 'Saved' : 'Save Sentence'}
          </button>
        </div>

        {segment.phoneticGuide && (
          <div className="mt-1 text-sm italic" style={{ color: 'var(--text-secondary)' }}>
            Pronunciation: {segment.phoneticGuide}
          </div>
        )}

        <div
          className="mt-2.5 rounded-lg border p-2.5 text-sm"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {translation ? (
            <>
              <span className="app-ui-chrome block text-[11px] font-semibold uppercase" style={{ color: 'var(--text-secondary)' }}>
                English Meaning
              </span>
              <div className="mt-0.5 font-medium">{translation}</div>
            </>
          ) : (
            <span className="text-xs italic" style={{ color: 'var(--text-secondary)' }}>
              No direct translation stored for this segment (marked for review). Click any word below to inspect it individually.
            </span>
          )}
        </div>
      </div>

      {/* Word-by-word breakdown */}
      {segment.wordBreakdown.length > 0 && (
        <div>
          <h3 className="app-ui-chrome mb-2 text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
            Word-by-Word Breakdown
          </h3>
          <div className="space-y-1.5">
            {segment.wordBreakdown.map((tok, idx) => (
              <button
                key={`${tok.token}-${idx}`}
                type="button"
                onClick={() => onSelectWord(tok.token)}
                className="flex w-full items-start justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left transition-colors hover:opacity-90"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold" style={{ color: 'var(--accent)' }}>
                    {tok.article ? `${tok.article} ` : ''}
                    {tok.token}
                  </div>
                  {tok.grammarRole && (
                    <div className="app-ui-chrome text-[11px] leading-snug" style={{ color: 'var(--text-secondary)' }}>
                      {tok.grammarRole}
                    </div>
                  )}
                </div>
                <div className="shrink-0 text-right text-xs font-medium">
                  {tok.meaning ?? <span style={{ color: 'var(--text-secondary)' }}>—</span>}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Sentence structure & grammar notes */}
      {(segment.structurePattern || segment.explanationNotes.length > 0) && (
        <div
          className="rounded-lg border p-3 space-y-2"
          style={{
            backgroundColor: 'var(--bg-muted)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {segment.structurePattern && (
            <div>
              <span className="app-ui-chrome block text-[11px] font-semibold uppercase" style={{ color: 'var(--accent)' }}>
                Sentence Structure
              </span>
              <p className="mt-0.5 text-xs font-medium">{segment.structurePattern}</p>
            </div>
          )}
          {segment.explanationNotes.length > 0 && (
            <ul className="list-disc pl-4 space-y-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
              {segment.explanationNotes.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Explain deeper (Section 8.3) */}
      <div className="border-t pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
        <button
          type="button"
          onClick={onToggleDeeper}
          aria-expanded={deeperOpen}
          className="app-ui-chrome flex w-full items-center justify-between rounded-lg border px-3 py-2 text-xs font-semibold transition-colors"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--bg-canvas)',
            color: 'var(--accent)',
          }}
        >
          <span className="inline-flex items-center gap-1.5">
            <HelpCircle className="h-3.5 w-3.5" />
            Explain this step by step
          </span>
          {deeperOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
        </button>

        {deeperOpen && (
          <div className="mt-2.5 space-y-2 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            <p>
              <strong style={{ color: 'var(--text-primary)' }}>1. Literal pieces:</strong>{' '}
              {segment.wordBreakdown
                .map((b) => `${b.token} (${b.meaning ?? '?'})`)
                .join(' → ')}
            </p>
            <p>
              <strong style={{ color: 'var(--text-primary)' }}>2. Why words appear in this order:</strong>{' '}
              {segment.structurePattern ??
                'German places the conjugated verb in position 2 in normal statements and pushes infinitives, participles, or separable prefixes to the end.'}
            </p>
            {linkedTopics.length > 0 && (
              <div>
                <strong style={{ color: 'var(--text-primary)' }}>3. Related grammar guides:</strong>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {linkedTopics.map((topic) => (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => onOpenGrammarTopic(topic.id)}
                      className="app-ui-chrome inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold"
                      style={{
                        borderColor: 'var(--accent)',
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent)',
                      }}
                    >
                      <BookOpen className="h-3 w-3" />
                      {topic.title}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}

function WordView({
  selection,
  saved,
  onSaveWord,
  onOpenGrammarTopic,
  onJumpToLocation,
  onPlay,
}: {
  selection: Extract<ContextualSelection, { kind: 'word' }>;
  saved: boolean;
  onSaveWord: () => void;
  onOpenGrammarTopic: (topicId: string) => void;
  onJumpToLocation: (chapterId: string, anchor: string) => void;
  onPlay: (rate?: SpeechRate) => void;
}) {
  const { word, entry, verb, tokenInfo, sourceSentence } = selection;
  const badge = provenanceBadge(tokenInfo.provenance);

  return (
    <>
      <div>
        <div className="mb-1 flex items-center justify-between gap-2">
          <span className="app-ui-chrome text-[11px] uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
            {tokenInfo.pos}
          </span>
          <span
            className="app-ui-chrome rounded px-1.5 py-0.5 text-[10px] font-semibold"
            style={{ backgroundColor: 'var(--bg-muted)', color: badge.tone }}
          >
            {badge.label}
          </span>
        </div>

        <div className="text-xl font-bold">
          {tokenInfo.article ? (
            <span style={{ color: 'var(--accent)' }}>{tokenInfo.article} </span>
          ) : null}
          {entry?.german ?? word}
        </div>

        <div className="app-ui-chrome mt-2 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onPlay()}
            className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold"
            style={{
              borderColor: 'var(--accent)',
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent)',
            }}
          >
            <Volume2 className="h-3.5 w-3.5" />
            Pronounce
          </button>
          <button
            type="button"
            onClick={() => onPlay(0.75)}
            className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          >
            <Play className="h-3 w-3" />
            Slow (0.75x)
          </button>
          <button
            type="button"
            onClick={onSaveWord}
            className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium"
            style={{
              borderColor: saved ? 'var(--accent)' : 'var(--border-subtle)',
              color: saved ? 'var(--accent)' : 'var(--text-primary)',
            }}
          >
            {saved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <BookmarkPlus className="h-3.5 w-3.5" />}
            {saved ? 'Saved' : 'Save Word'}
          </button>
        </div>

        {tokenInfo.gender && (
          <div className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
            Noun gender: <strong style={{ color: 'var(--text-primary)' }}>{tokenInfo.gender}</strong>
            {entry?.plural ? ` · Plural: ${entry.plural}` : ''}
          </div>
        )}

        {entry?.phonetic && (
          <div className="mt-1 text-sm italic" style={{ color: 'var(--text-secondary)' }}>
            Pronunciation: ({entry.phonetic})
          </div>
        )}
      </div>

      <div
        className="rounded-lg border p-3 text-sm"
        style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
      >
        <span className="app-ui-chrome block text-[11px] font-semibold uppercase" style={{ color: 'var(--text-secondary)' }}>
          English Meaning
        </span>
        <div className="mt-0.5 font-medium">
          {tokenInfo.meaning ?? (
            <span className="text-xs italic" style={{ color: 'var(--text-secondary)' }}>
              Not found in the textbook mini-dictionary or extracted glosses (needs review).
            </span>
          )}
        </div>
        {tokenInfo.grammarRole && (
          <div className="mt-2 border-t pt-2 text-xs" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
            <strong style={{ color: 'var(--text-primary)' }}>Grammatical function:</strong> {tokenInfo.grammarRole}
          </div>
        )}
      </div>

      {sourceSentence && (
        <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          <span className="app-ui-chrome block text-[11px] font-semibold uppercase">In current context</span>
          <p className="mt-0.5 italic" style={{ color: 'var(--text-primary)' }}>
            &ldquo;{sourceSentence}&rdquo;
          </p>
        </div>
      )}

      {verb && (
        <div
          className="rounded-lg border p-3 space-y-1.5 text-xs"
          style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="font-semibold" style={{ color: 'var(--accent)' }}>
            Appendix A Verb Conjugation: {verb.infinitive}
          </div>
          {verb.present && <div><strong>Present:</strong> {verb.present}</div>}
          {verb.simplePast && <div><strong>Simple Past:</strong> {verb.simplePast}</div>}
          {verb.pastParticiple && (
            <div>
              <strong>Past Participle:</strong> {verb.pastParticiple}
              {verb.auxiliary ? ` (aux: ${verb.auxiliary})` : ''}
            </div>
          )}
          {verb.imperative && <div><strong>Imperative:</strong> {verb.imperative}</div>}
        </div>
      )}

      {entry && entry.occurrences.length > 0 && (
        <div>
          <h4 className="app-ui-chrome mb-1.5 text-[11px] font-semibold uppercase" style={{ color: 'var(--text-secondary)' }}>
            Textbook Occurrences
          </h4>
          <div className="space-y-1">
            {entry.occurrences.slice(0, 4).map((occ) => (
              <button
                key={occ.segmentId}
                type="button"
                onClick={() => onJumpToLocation(occ.chapterId, occ.sectionAnchor)}
                className="block w-full rounded border px-2.5 py-1.5 text-left text-xs hover:opacity-85"
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-canvas)' }}
              >
                <span className="font-medium" style={{ color: 'var(--accent)' }}>
                  {occ.contextualMeaning}
                </span>
                <span className="block text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                  Jump to section ({occ.chapterId.replace(/^\d+_\d+-/, '')} #{occ.sectionAnchor})
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {tokenInfo.article && (
        <button
          type="button"
          onClick={() => onOpenGrammarTopic('articles-and-gender')}
          className="app-ui-chrome inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold"
          style={{
            borderColor: 'var(--accent)',
            backgroundColor: 'var(--accent-soft)',
            color: 'var(--accent)',
          }}
        >
          <BookOpen className="h-3.5 w-3.5" />
          Why does {tokenInfo.article} work this way?
        </button>
      )}
    </>
  );
}
