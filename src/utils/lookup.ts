import type { LexiconEntry, VerbEntry, WordBreakdownToken } from '../types/book';

const CORE_WORDS: Record<string, { base: string; pos: string; role: string; meaning: string }> = {
  der: { base: 'der', pos: 'article', role: 'Definite article ("the" — masc. nom., fem. dat./gen., pl. gen.)', meaning: 'the' },
  die: { base: 'die', pos: 'article', role: 'Definite article ("the" — fem. nom./acc. or plural nom./acc.)', meaning: 'the' },
  das: { base: 'das', pos: 'article', role: 'Neuter definite article ("the") or demonstrative ("that")', meaning: 'the / that' },
  den: { base: 'der', pos: 'article', role: 'Definite article ("the" — masc. accusative or plural dative)', meaning: 'the' },
  dem: { base: 'der/das', pos: 'article', role: 'Definite article ("the" — masc./neuter dative: "to/for the")', meaning: 'the' },
  des: { base: 'der/das', pos: 'article', role: 'Definite article ("the" — masc./neuter genitive: "of the")', meaning: 'of the' },
  ein: { base: 'ein', pos: 'article', role: 'Indefinite article ("a/an" — masc. nom. or neuter nom./acc.)', meaning: 'a / an' },
  eine: { base: 'ein', pos: 'article', role: 'Indefinite article ("a/an" — fem. nom./acc.)', meaning: 'a / an' },
  einen: { base: 'ein', pos: 'article', role: 'Indefinite article ("a/an" — masc. accusative)', meaning: 'a / an' },
  einem: { base: 'ein', pos: 'article', role: 'Indefinite article ("a/an" — masc./neuter dative)', meaning: 'a / an' },
  einer: { base: 'ein', pos: 'article', role: 'Indefinite article ("a/an" — fem. dative/genitive)', meaning: 'a / an' },
  ich: { base: 'ich', pos: 'pronoun', role: '1st-person singular subject pronoun (nominative)', meaning: 'I' },
  du: { base: 'du', pos: 'pronoun', role: '2nd-person singular informal subject pronoun', meaning: 'you (informal)' },
  er: { base: 'er', pos: 'pronoun', role: '3rd-person singular masculine subject pronoun', meaning: 'he / it' },
  es: { base: 'es', pos: 'pronoun', role: '3rd-person singular neuter pronoun', meaning: 'it' },
  wir: { base: 'wir', pos: 'pronoun', role: '1st-person plural subject pronoun', meaning: 'we' },
  ihr: { base: 'ihr', pos: 'pronoun', role: '2nd-person plural informal ("you all") or possessive ("her/their")', meaning: 'you all / her' },
  sie: { base: 'sie', pos: 'pronoun', role: '3rd-person "she" or "they" (capitalized "Sie" = formal "you")', meaning: 'she / they' },
  Sie: { base: 'Sie', pos: 'pronoun', role: 'Formal "you" (singular & plural; always capitalized)', meaning: 'you (formal)' },
  mich: { base: 'ich', pos: 'pronoun', role: 'Accusative / reflexive pronoun ("me / myself")', meaning: 'me' },
  mir: { base: 'ich', pos: 'pronoun', role: 'Dative pronoun ("to/for me")', meaning: 'to me / me' },
  dich: { base: 'du', pos: 'pronoun', role: 'Accusative / reflexive pronoun ("you / yourself")', meaning: 'you' },
  dir: { base: 'du', pos: 'pronoun', role: 'Dative pronoun ("to/for you", informal)', meaning: 'to you / you' },
  ihnen: { base: 'sie', pos: 'pronoun', role: 'Dative plural pronoun ("to them")', meaning: 'to them' },
  Ihnen: { base: 'Sie', pos: 'pronoun', role: 'Formal dative pronoun ("to you")', meaning: 'to you (formal)' },
  sich: { base: 'sich', pos: 'pronoun', role: '3rd-person reflexive pronoun', meaning: 'oneself / himself / herself / themselves' },
  nicht: { base: 'nicht', pos: 'adverb', role: 'Negates verbs, adjectives, or entire statements', meaning: 'not' },
  und: { base: 'und', pos: 'conjunction', role: 'Coordinating conjunction (keeps V2 word order)', meaning: 'and' },
  aber: { base: 'aber', pos: 'conjunction', role: 'Coordinating conjunction (keeps V2 word order)', meaning: 'but' },
  weil: { base: 'weil', pos: 'conjunction', role: 'Subordinating conjunction (pushes conjugated verb to end)', meaning: 'because' },
  dass: { base: 'dass', pos: 'conjunction', role: 'Subordinating conjunction (pushes conjugated verb to end)', meaning: 'that' },
};

/**
 * Looks up an individual German word from selection/click in the reader
 * against closed-class grammar words, Appendix A verbs, and the unified textbook lexicon.
 */
export function lookupWordLocally(
  rawWord: string,
  lexiconMap: Map<string, LexiconEntry>,
  verbs: VerbEntry[],
): {
  word: string;
  entry: LexiconEntry | null;
  verb: VerbEntry | null;
  tokenInfo: WordBreakdownToken;
} {
  const clean = rawWord.trim().replace(/^[.,!?;:"'“”„()[\]/…]+|[.,!?;:"'“”„()[\]/…]+$/g, '');
  const lower = clean.toLowerCase();

  if (clean in CORE_WORDS) {
    const cw = CORE_WORDS[clean];
    return {
      word: clean,
      entry: lexiconMap.get(lower) ?? null,
      verb: null,
      tokenInfo: {
        token: clean,
        baseForm: cw.base,
        article: null,
        gender: null,
        pos: cw.pos,
        grammarRole: cw.role,
        meaning: cw.meaning,
        provenance: 'grammar_core',
      },
    };
  }

  if (lower in CORE_WORDS) {
    const cw = CORE_WORDS[lower];
    return {
      word: clean,
      entry: lexiconMap.get(lower) ?? null,
      verb: null,
      tokenInfo: {
        token: clean,
        baseForm: cw.base,
        article: null,
        gender: null,
        pos: cw.pos,
        grammarRole: cw.role,
        meaning: cw.meaning,
        provenance: 'grammar_core',
      },
    };
  }

  const directLex = lexiconMap.get(lower) ?? null;
  const matchedVerb =
    verbs.find((v) => v.infinitive.toLowerCase() === lower) ??
    verbs.find((v) =>
      [v.present, v.simplePast, v.pastParticiple, v.imperative]
        .filter(Boolean)
        .some((list) =>
          list!
            .split(',')
            .map((s) => s.trim().toLowerCase())
            .includes(lower),
        ),
    ) ??
    null;

  if (directLex) {
    return {
      word: clean,
      entry: directLex,
      verb: matchedVerb,
      tokenInfo: {
        token: clean,
        baseForm: directLex.baseForm,
        article: directLex.article,
        gender: directLex.gender,
        pos: directLex.pos,
        grammarRole: directLex.article
          ? `${directLex.gender ?? ''} noun (${directLex.article} ${directLex.german})`.trim()
          : directLex.pos,
        meaning: directLex.english,
        provenance: directLex.sources[0] ?? directLex.provenance,
      },
    };
  }

  if (matchedVerb) {
    return {
      word: clean,
      entry: null,
      verb: matchedVerb,
      tokenInfo: {
        token: clean,
        baseForm: matchedVerb.infinitive,
        article: null,
        gender: null,
        pos: 'verb',
        grammarRole: `Form of '${matchedVerb.infinitive}' (aux: ${matchedVerb.auxiliary ?? '—'})`,
        meaning: matchedVerb.english,
        provenance: 'Appendix A',
      },
    };
  }

  // Light suffix fallback for regular verb/noun inflections
  for (const suffix of ['st', 'en', 'te', 'ten', 'e', 't', 'n', 's', 'er']) {
    if (lower.endsWith(suffix) && lower.length > suffix.length + 2) {
      const stem = lower.slice(0, -suffix.length);
      for (const cand of [stem, `${stem}en`, `${stem}n`]) {
        const hit = lexiconMap.get(cand);
        if (hit) {
          return {
            word: clean,
            entry: hit,
            verb: null,
            tokenInfo: {
              token: clean,
              baseForm: hit.baseForm,
              article: hit.article,
              gender: hit.gender,
              pos: hit.pos,
              grammarRole: `Inflected form of ${hit.article ? `${hit.article} ` : ''}${hit.german}`,
              meaning: hit.english,
              provenance: 'morphology+lexicon',
            },
          };
        }
      }
    }
  }

  return {
    word: clean,
    entry: null,
    verb: null,
    tokenInfo: {
      token: clean,
      baseForm: clean,
      article: null,
      gender: null,
      pos: clean && clean[0] === clean[0]?.toUpperCase() ? 'noun (unmatched)' : 'word',
      grammarRole: null,
      meaning: null,
      provenance: 'none',
    },
  };
}
