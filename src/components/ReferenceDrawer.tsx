import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Search, Volume2, X } from 'lucide-react';
import type { GrammarTopic, LexiconEntry, VerbEntry } from '../types/book';
import { GRAMMAR_TOPICS } from '../data/grammarTopics';
import type { SpeechControllerState } from '../hooks/useSpeech';

export type ReferenceTab = 'grammar' | 'verbs' | 'dictionary';

interface ReferenceDrawerProps {
  initialTab: ReferenceTab;
  initialTopicId?: string | null;
  verbs: VerbEntry[];
  lexicon: LexiconEntry[];
  speech: SpeechControllerState;
  onJumpToTextbook: (chapterId: string, anchor: string) => void;
  onClose: () => void;
}

export function ReferenceDrawer({
  initialTab,
  initialTopicId,
  verbs,
  lexicon,
  speech,
  onJumpToTextbook,
  onClose,
}: ReferenceDrawerProps) {
  const [tab, setTab] = useState<ReferenceTab>(initialTab);
  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    initialTopicId || GRAMMAR_TOPICS[0].id,
  );
  const [query, setQuery] = useState('');
  const [revealedCheck, setRevealedCheck] = useState<Record<string, boolean>>({});

  const activeTopic: GrammarTopic =
    GRAMMAR_TOPICS.find((t) => t.id === selectedTopicId) ?? GRAMMAR_TOPICS[0];

  const q = query.trim().toLowerCase();

  const filteredTopics = useMemo(() => {
    if (!q) return GRAMMAR_TOPICS;
    return GRAMMAR_TOPICS.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.plainEnglishTerm.toLowerCase().includes(q) ||
        t.whatIsIt.toLowerCase().includes(q),
    );
  }, [q]);

  const filteredVerbs = useMemo(() => {
    if (!q) return verbs;
    return verbs.filter(
      (v) =>
        v.infinitive.toLowerCase().includes(q) ||
        v.english.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q),
    );
  }, [q, verbs]);

  const filteredLexicon = useMemo(() => {
    if (!q) return lexicon.slice(0, 60);
    return lexicon
      .filter(
        (e) =>
          e.german.toLowerCase().includes(q) ||
          e.english.toLowerCase().includes(q),
      )
      .slice(0, 80);
  }, [q, lexicon]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6">
      <div
        role="dialog"
        aria-label="Integrated Grammar, Verb, and Dictionary Reference"
        className="flex h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-primary)',
        }}
      >
        {/* Header & integrated tabs */}
        <div
          className="app-ui-chrome flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-1.5">
            {(
              [
                ['grammar', `Grammar (${GRAMMAR_TOPICS.length})`],
                ['verbs', `Verb Tables (${verbs.length})`],
                ['dictionary', `Dictionary (${lexicon.length})`],
              ] as const
            ).map(([id, label]) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setTab(id);
                    setQuery('');
                  }}
                  className="rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                    color: active ? 'var(--accent)' : 'var(--text-secondary)',
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 hover:opacity-75"
            style={{ color: 'var(--text-secondary)' }}
            aria-label="Close reference"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search bar */}
        <div className="app-ui-chrome border-b px-4 py-2" style={{ borderColor: 'var(--border-subtle)' }}>
          <div
            className="flex items-center gap-2 rounded-lg border px-3 py-1.5"
            style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
          >
            <Search className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--text-secondary)' }} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                tab === 'grammar'
                  ? 'Filter grammar topics (e.g., Dative, Word Order, Modal)...'
                  : tab === 'verbs'
                    ? 'Search Appendix A verbs (German or English)...'
                    : 'Search German or English words across Appendix B, C & chapters...'
              }
              className="w-full bg-transparent text-xs outline-none"
              style={{ color: 'var(--text-primary)' }}
            />
          </div>
        </div>

        {/* Body */}
        {tab === 'grammar' && (
          <div className="flex min-h-0 flex-1 flex-col md:flex-row">
            <nav
              aria-label="Grammar topics"
              className="app-ui-chrome max-h-44 w-full shrink-0 overflow-y-auto border-b p-2 md:max-h-none md:w-64 md:border-r md:border-b-0"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-sidebar)' }}
            >
              {filteredTopics.map((t) => {
                const active = t.id === activeTopic.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTopicId(t.id)}
                    className="mb-0.5 w-full rounded-lg px-2.5 py-2 text-left text-xs transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                      color: active ? 'var(--accent)' : 'var(--text-primary)',
                      fontWeight: active ? 600 : 400,
                    }}
                  >
                    <div>{t.title}</div>
                    <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                      {t.plainEnglishTerm}
                    </div>
                  </button>
                );
              })}
            </nav>

            <div className="app-typography-root flex-1 overflow-y-auto p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
                <div>
                  <h2 className="text-xl font-bold" style={{ color: 'var(--accent)' }}>
                    {activeTopic.title}
                  </h2>
                  <p className="text-xs italic" style={{ color: 'var(--text-secondary)' }}>
                    Plain English: {activeTopic.plainEnglishTerm}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onJumpToTextbook(activeTopic.sourceRef.chapterId, activeTopic.sourceRef.anchor);
                    onClose();
                  }}
                  className="app-ui-chrome inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold"
                  style={{
                    borderColor: 'var(--accent)',
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent)',
                  }}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Read in {activeTopic.sourceRef.label}
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>

              {activeTopic.prerequisiteIds && activeTopic.prerequisiteIds.length > 0 && (
                <div className="app-ui-chrome flex flex-wrap items-center gap-1.5 text-xs">
                  <span style={{ color: 'var(--text-secondary)' }}>Helpful first:</span>
                  {activeTopic.prerequisiteIds.map((pid) => {
                    const pre = GRAMMAR_TOPICS.find((t) => t.id === pid);
                    if (!pre) return null;
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => setSelectedTopicId(pid)}
                        className="rounded border px-2 py-0.5 text-[11px] underline"
                        style={{ borderColor: 'var(--border-subtle)', color: 'var(--accent)' }}
                      >
                        {pre.title}
                      </button>
                    );
                  })}
                </div>
              )}

              <SectionBlock title="1. What is it?" body={activeTopic.whatIsIt} />
              <SectionBlock title="2. Why does it exist?" body={activeTopic.whyDoesItExist} />
              <SectionBlock title="3. How does it work?" body={activeTopic.howItWorks} />

              <div
                className="rounded-lg border p-3.5 space-y-2 text-sm"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="app-ui-chrome text-xs font-semibold uppercase" style={{ color: 'var(--accent)' }}>
                  Rules vs. Patterns vs. Exceptions
                </div>
                <p><strong>General rule:</strong> {activeTopic.rulesVsExceptions.generalRule}</p>
                <p><strong>Common pattern:</strong> {activeTopic.rulesVsExceptions.commonPattern}</p>
                <p><strong>Exceptions to watch:</strong> {activeTopic.rulesVsExceptions.exceptions}</p>
              </div>

              <div>
                <h3 className="app-ui-chrome mb-2 text-xs font-semibold uppercase" style={{ color: 'var(--accent)' }}>
                  4 &amp; 5. What it looks like &amp; what it means
                </h3>
                <div className="space-y-2">
                  {activeTopic.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="rounded-lg border p-2.5 text-sm"
                      style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-bold">{ex.german}</div>
                        <button
                          type="button"
                          onClick={() => speech.speakItem(ex.german)}
                          aria-label={`Pronounce ${ex.german}`}
                          className="shrink-0 rounded p-1 hover:opacity-75"
                          style={{ color: 'var(--accent)' }}
                          title="Listen (synthetic speech)"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="italic">{ex.english}</div>
                      <div className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>{ex.note}</div>
                    </div>
                  ))}
                </div>
              </div>

              <SectionBlock title="6. How can I recognise it?" body={activeTopic.howToRecognise} />
              <SectionBlock title="7. How can I use it?" body={activeTopic.howToUse} />
              <SectionBlock title="8. Mistakes to avoid" body={activeTopic.mistakesToAvoid} />

              {/* 9. Quick Check */}
              <div
                className="rounded-lg border p-3.5 space-y-2"
                style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="app-ui-chrome text-xs font-semibold uppercase" style={{ color: 'var(--accent)' }}>
                  9. Check Your Understanding
                </div>
                <p className="text-sm font-medium">{activeTopic.quickCheck.prompt}</p>
                {!revealedCheck[activeTopic.id] ? (
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedCheck((prev) => ({ ...prev, [activeTopic.id]: true }))
                    }
                    className="app-ui-chrome rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
                    style={{ backgroundColor: 'var(--accent)' }}
                  >
                    Reveal Answer &amp; Explanation
                  </button>
                ) : (
                  <div className="space-y-1 text-sm">
                    <div className="inline-flex items-center gap-1.5 font-bold" style={{ color: 'var(--accent)' }}>
                      <CheckCircle2 className="h-4 w-4" />
                      {activeTopic.quickCheck.answer}
                    </div>
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {activeTopic.quickCheck.explanation}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'verbs' && (
          <div className="app-typography-root flex-1 overflow-y-auto p-4 space-y-3">
            <div className="flex items-center justify-between text-xs" style={{ color: 'var(--text-secondary)' }}>
              <span>Conjugation paradigms extracted verbatim from Appendix A (no invented forms).</span>
              <button
                type="button"
                onClick={() => {
                  onJumpToTextbook('37_9781118491409-bapp01', 'a2');
                  onClose();
                }}
                className="app-ui-chrome font-semibold underline"
                style={{ color: 'var(--accent)' }}
              >
                Open Appendix A →
              </button>
            </div>
            {filteredVerbs.map((v) => (
              <div
                key={v.infinitive}
                className="rounded-xl border p-3.5 space-y-1.5"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => speech.speakItem(v.infinitive)}
                      aria-label={`Pronounce ${v.infinitive}`}
                      className="rounded p-1 hover:opacity-75"
                      style={{ color: 'var(--accent)' }}
                      title="Listen (synthetic speech)"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                    <span className="text-base font-bold" style={{ color: 'var(--accent)' }}>
                      {v.infinitive}
                    </span>{' '}
                    <span className="text-sm italic">({v.english})</span>
                  </div>
                  <span className="app-ui-chrome text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    {v.category}
                  </span>
                </div>
                <div className="grid gap-1 text-xs sm:grid-cols-2">
                  {v.present && <div><strong>Present:</strong> {v.present}</div>}
                  {v.simplePast && <div><strong>Simple Past:</strong> {v.simplePast}</div>}
                  {v.pastParticiple && (
                    <div>
                      <strong>Past Participle:</strong> {v.pastParticiple}
                      {v.auxiliary ? ` · aux: ${v.auxiliary}` : ''}
                    </div>
                  )}
                  {v.presentSubjunctive && <div><strong>Present Subjunctive:</strong> {v.presentSubjunctive}</div>}
                  {v.imperative && <div><strong>Imperative:</strong> {v.imperative}</div>}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'dictionary' && (
          <div className="app-typography-root flex-1 overflow-y-auto p-4 space-y-2">
            <p className="app-ui-chrome text-xs" style={{ color: 'var(--text-secondary)' }}>
              Showing {filteredLexicon.length} of {lexicon.length} unified textbook entries (Appendix B, Appendix C, and chapter glosses).
            </p>
            <div className="divide-y rounded-xl border" style={{ borderColor: 'var(--border-subtle)' }}>
              {filteredLexicon.map((entry) => (
                <div
                  key={`${entry.german}-${entry.sources[0]}`}
                  className="flex flex-wrap items-baseline justify-between gap-2 px-3.5 py-2"
                >
                  <div className="flex items-baseline gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        speech.speakItem(
                          entry.article ? `${entry.article} ${entry.german}` : entry.german,
                        )
                      }
                      aria-label={`Pronounce ${entry.german}`}
                      className="shrink-0 rounded p-0.5 hover:opacity-75"
                      style={{ color: 'var(--accent)' }}
                      title="Listen (synthetic speech)"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                    <div>
                      <span className="font-bold">
                        {entry.article ? `${entry.article} ` : ''}
                        {entry.german}
                      </span>
                      {entry.phonetic && (
                        <span className="ml-1.5 text-xs italic" style={{ color: 'var(--text-secondary)' }}>
                          ({entry.phonetic})
                        </span>
                      )}
                      {entry.gender && (
                        <span className="ml-1.5 text-[11px]" style={{ color: 'var(--accent)' }}>
                          [{entry.gender}]
                        </span>
                      )}
                      <span className="ml-2 text-sm">— {entry.english}</span>
                    </div>
                  </div>
                  <span className="app-ui-chrome text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                    {entry.sources.join(', ')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SectionBlock({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <h3 className="app-ui-chrome mb-1 text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--accent)' }}>
        {title}
      </h3>
      <p className="text-sm leading-relaxed">{body}</p>
    </div>
  );
}
