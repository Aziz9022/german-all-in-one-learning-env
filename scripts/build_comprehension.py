"""Phase 4 comprehension, lexicon, verb table, and translation pipeline.

Reads extracted chapters & segments from `local-book-data/` and builds:
  - `local-book-data/verbs.json`                  Appendix A structured verb reference
  - `local-book-data/lexicon.json`                Unified dictionary + chapter gloss lexicon
  - `local-book-data/segments/<id>.json`          Enriched with wordBreakdown, grammarRefs, appTranslation
  - `local-book-data/comprehension-manifest.json` Resumable Phase 4 checkpoint manifest
  - `local-book-data/translation-audit.json`      Factual translation & breakdown audit

Usage:
  python scripts/build_comprehension.py
  python scripts/build_comprehension.py --force
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent.parent
OEBPS = ROOT / "5fzmlxy5_files" / "OEBPS"
DATA_DIR = ROOT / "local-book-data"
SEGMENTS_DIR = DATA_DIR / "segments"
MANIFEST_PATH = DATA_DIR / "comprehension-manifest.json"

# Closed-class German grammatical words with plain-English beginner explanations
GRAMMAR_WORDS: dict[str, dict[str, str]] = {
    # Definite articles & contractions
    "der": {"base": "der", "pos": "article", "role": "definite article ('the' — masc. nom., fem. dat./gen., or pl. gen.)", "meaning": "the"},
    "die": {"base": "die", "pos": "article", "role": "definite article ('the' — fem. nom./acc. or plural nom./acc.)", "meaning": "the"},
    "das": {"base": "das", "pos": "article / pronoun", "role": "neuter definite article ('the' — nom./acc.) or 'that'", "meaning": "the / that"},
    "den": {"base": "der", "pos": "article", "role": "definite article ('the' — masc. accusative / plural dative)", "meaning": "the"},
    "dem": {"base": "der/das", "pos": "article", "role": "definite article ('the' — masc./neuter dative: 'to/for the')", "meaning": "the"},
    "des": {"base": "der/das", "pos": "article", "role": "definite article ('the' — masc./neuter genitive: 'of the')", "meaning": "of the"},
    # Indefinite & negative articles
    "ein": {"base": "ein", "pos": "article", "role": "indefinite article ('a/an' — masc. nom. or neuter nom./acc.)", "meaning": "a / an"},
    "eine": {"base": "ein", "pos": "article", "role": "indefinite article ('a/an' — fem. nom./acc.)", "meaning": "a / an"},
    "einen": {"base": "ein", "pos": "article", "role": "indefinite article ('a/an' — masc. accusative direct object)", "meaning": "a / an"},
    "einem": {"base": "ein", "pos": "article", "role": "indefinite article ('a/an' — masc./neuter dative)", "meaning": "a / an"},
    "einer": {"base": "ein", "pos": "article", "role": "indefinite article ('a/an' — fem. dative/genitive)", "meaning": "a / an"},
    "eines": {"base": "ein", "pos": "article", "role": "indefinite article ('a/an' — masc./neuter genitive)", "meaning": "of a / an"},
    "kein": {"base": "kein", "pos": "article", "role": "negative article ('no / not a' — masc. nom., neuter nom./acc.)", "meaning": "no / not a"},
    "keine": {"base": "kein", "pos": "article", "role": "negative article ('no / not any' — fem. or plural)", "meaning": "no / not any"},
    "keinen": {"base": "kein", "pos": "article", "role": "negative article ('no' — masc. accusative or plural dative)", "meaning": "no / not any"},
    "keinem": {"base": "kein", "pos": "article", "role": "negative article ('no' — masc./neuter dative)", "meaning": "no / not any"},
    "keiner": {"base": "kein", "pos": "article", "role": "negative article ('no' — fem. dative/genitive)", "meaning": "no / not any"},
    # Personal pronouns
    "ich": {"base": "ich", "pos": "pronoun", "role": "1st-person singular subject pronoun (nominative)", "meaning": "I"},
    "du": {"base": "du", "pos": "pronoun", "role": "2nd-person singular informal subject pronoun (nominative)", "meaning": "you (informal)"},
    "er": {"base": "er", "pos": "pronoun", "role": "3rd-person singular masculine subject pronoun (nominative)", "meaning": "he / it"},
    "es": {"base": "es", "pos": "pronoun", "role": "3rd-person singular neuter subject/object pronoun", "meaning": "it"},
    "wir": {"base": "wir", "pos": "pronoun", "role": "1st-person plural subject pronoun (nominative)", "meaning": "we"},
    "ihr": {"base": "ihr", "pos": "pronoun / possessive", "role": "2nd-person plural informal ('you all') OR 'her / their'", "meaning": "you all / her / their"},
    "sie": {"base": "sie", "pos": "pronoun", "role": "3rd-person 'she' or 'they' (or capitalized 'Sie' = formal 'you')", "meaning": "she / they / you (formal)"},
    "mich": {"base": "ich", "pos": "pronoun", "role": "accusative / reflexive object pronoun ('me / myself')", "meaning": "me"},
    "mir": {"base": "ich", "pos": "pronoun", "role": "dative indirect object pronoun ('to/for me')", "meaning": "to me / me"},
    "dich": {"base": "du", "pos": "pronoun", "role": "accusative / reflexive pronoun ('you / yourself', informal)", "meaning": "you"},
    "dir": {"base": "du", "pos": "pronoun", "role": "dative pronoun ('to/for you', informal)", "meaning": "to you / you"},
    "ihn": {"base": "er", "pos": "pronoun", "role": "masculine accusative object pronoun ('him / it')", "meaning": "him / it"},
    "ihm": {"base": "er/es", "pos": "pronoun", "role": "masculine/neuter dative pronoun ('to/for him/it')", "meaning": "to him / to it"},
    "uns": {"base": "wir", "pos": "pronoun", "role": "accusative/dative/reflexive pronoun ('us / to us / ourselves')", "meaning": "us / to us"},
    "euch": {"base": "ihr", "pos": "pronoun", "role": "plural informal accusative/dative/reflexive ('you all')", "meaning": "you all"},
    "ihnen": {"base": "sie/Sie", "pos": "pronoun", "role": "dative pronoun ('to them'; capitalized 'Ihnen' = formal 'to you')", "meaning": "to them / to you (formal)"},
    "sich": {"base": "sich", "pos": "pronoun", "role": "3rd-person reflexive pronoun ('himself / herself / itself / themselves / yourself')", "meaning": "oneself"},
    "man": {"base": "man", "pos": "pronoun", "role": "impersonal subject pronoun ('one / people / you in general')", "meaning": "one / people"},
    # Possessives & demonstratives
    "mein": {"base": "mein", "pos": "possessive", "role": "possessive determiner ('my' — masc. nom. / neuter nom./acc.)", "meaning": "my"},
    "meine": {"base": "mein", "pos": "possessive", "role": "possessive determiner ('my' — fem. or plural)", "meaning": "my"},
    "meinen": {"base": "mein", "pos": "possessive", "role": "possessive determiner ('my' — masc. acc. or pl. dat.)", "meaning": "my"},
    "meinem": {"base": "mein", "pos": "possessive", "role": "possessive determiner ('my' — masc./neuter dative)", "meaning": "my"},
    "meiner": {"base": "mein", "pos": "possessive", "role": "possessive determiner ('my' — fem. dat./gen.)", "meaning": "my"},
    "dein": {"base": "dein", "pos": "possessive", "role": "possessive determiner ('your', informal sg.)", "meaning": "your"},
    "deine": {"base": "dein", "pos": "possessive", "role": "possessive determiner ('your', fem./pl.)", "meaning": "your"},
    "sein": {"base": "sein", "pos": "possessive / verb", "role": "possessive ('his/its') OR infinitive verb 'to be'", "meaning": "his / its / to be"},
    "seine": {"base": "sein", "pos": "possessive", "role": "possessive determiner ('his/its' — fem./pl.)", "meaning": "his / its"},
    "unser": {"base": "unser", "pos": "possessive", "role": "possessive determiner ('our')", "meaning": "our"},
    "unsere": {"base": "unser", "pos": "possessive", "role": "possessive determiner ('our' — fem./pl.)", "meaning": "our"},
    "dieser": {"base": "dieser", "pos": "demonstrative", "role": "demonstrative ('this/that' — masc. nom. or fem. dat.)", "meaning": "this"},
    "diese": {"base": "dieser", "pos": "demonstrative", "role": "demonstrative ('this/these' — fem. or plural)", "meaning": "this / these"},
    "dieses": {"base": "dieser", "pos": "demonstrative", "role": "demonstrative ('this' — neuter nom./acc.)", "meaning": "this"},
    "diesen": {"base": "dieser", "pos": "demonstrative", "role": "demonstrative ('this' — masc. acc.)", "meaning": "this"},
    "diesem": {"base": "dieser", "pos": "demonstrative", "role": "demonstrative ('this' — masc./neuter dat.)", "meaning": "this"},
    # Core auxiliaries & modals
    "bin": {"base": "sein", "pos": "verb", "role": "1st-sg. present of 'sein' (to be)", "meaning": "am"},
    "bist": {"base": "sein", "pos": "verb", "role": "2nd-sg. informal present of 'sein' (to be)", "meaning": "are"},
    "ist": {"base": "sein", "pos": "verb", "role": "3rd-sg. present of 'sein' (to be)", "meaning": "is"},
    "sind": {"base": "sein", "pos": "verb", "role": "1st/3rd-pl. & formal present of 'sein' (to be)", "meaning": "are"},
    "seid": {"base": "sein", "pos": "verb", "role": "2nd-pl. informal present of 'sein' (to be)", "meaning": "are"},
    "war": {"base": "sein", "pos": "verb", "role": "1st/3rd-sg. simple past of 'sein' (to be)", "meaning": "was"},
    "waren": {"base": "sein", "pos": "verb", "role": "1st/3rd-pl. & formal simple past of 'sein'", "meaning": "were"},
    "habe": {"base": "haben", "pos": "verb", "role": "1st-sg. present of 'haben' (to have)", "meaning": "have"},
    "hast": {"base": "haben", "pos": "verb", "role": "2nd-sg. informal present of 'haben'", "meaning": "have"},
    "hat": {"base": "haben", "pos": "verb", "role": "3rd-sg. present of 'haben'", "meaning": "has"},
    "haben": {"base": "haben", "pos": "verb", "role": "infinitive / plural / formal present of 'haben'", "meaning": "to have / have"},
    "hatte": {"base": "haben", "pos": "verb", "role": "1st/3rd-sg. simple past of 'haben'", "meaning": "had"},
    "hätte": {"base": "haben", "pos": "verb", "role": "Subjunctive II of 'haben'", "meaning": "would have"},
    "wäre": {"base": "sein", "pos": "verb", "role": "Subjunctive II of 'sein'", "meaning": "would be"},
    "werde": {"base": "werden", "pos": "verb", "role": "1st-sg. present of 'werden' (future/passive auxiliary)", "meaning": "will / become"},
    "wirst": {"base": "werden", "pos": "verb", "role": "2nd-sg. present of 'werden'", "meaning": "will / become"},
    "wird": {"base": "werden", "pos": "verb", "role": "3rd-sg. present of 'werden'", "meaning": "will / becomes"},
    "werden": {"base": "werden", "pos": "verb", "role": "infinitive / plural present of 'werden'", "meaning": "will / to become"},
    "würde": {"base": "werden", "pos": "verb", "role": "Subjunctive II auxiliary ('would')", "meaning": "would"},
    "würden": {"base": "werden", "pos": "verb", "role": "plural/formal Subjunctive II auxiliary ('would')", "meaning": "would"},
    "kann": {"base": "können", "pos": "modal verb", "role": "1st/3rd-sg. present of 'können' (pushes main verb to end as infinitive)", "meaning": "can / am able to"},
    "kannst": {"base": "können", "pos": "modal verb", "role": "2nd-sg. present of 'können'", "meaning": "can"},
    "können": {"base": "können", "pos": "modal verb", "role": "infinitive / plural / formal present of 'können'", "meaning": "can / to be able to"},
    "könnte": {"base": "können", "pos": "modal verb", "role": "Subjunctive II of 'können' (polite request)", "meaning": "could"},
    "muss": {"base": "müssen", "pos": "modal verb", "role": "1st/3rd-sg. present of 'müssen'", "meaning": "must / have to"},
    "musst": {"base": "müssen", "pos": "modal verb", "role": "2nd-sg. present of 'müssen'", "meaning": "must / have to"},
    "müssen": {"base": "müssen", "pos": "modal verb", "role": "infinitive / plural / formal present of 'müssen'", "meaning": "must / have to"},
    "darf": {"base": "dürfen", "pos": "modal verb", "role": "1st/3rd-sg. present of 'dürfen' (permission)", "meaning": "may / am allowed to"},
    "dürfen": {"base": "dürfen", "pos": "modal verb", "role": "infinitive / plural / formal present of 'dürfen'", "meaning": "may / are allowed to"},
    "soll": {"base": "sollen", "pos": "modal verb", "role": "1st/3rd-sg. present of 'sollen' (duty/expectation)", "meaning": "should / am supposed to"},
    "sollen": {"base": "sollen", "pos": "modal verb", "role": "infinitive / plural / formal present of 'sollen'", "meaning": "should / supposed to"},
    "will": {"base": "wollen", "pos": "modal verb", "role": "1st/3rd-sg. present of 'wollen' (intention)", "meaning": "want to"},
    "willst": {"base": "wollen", "pos": "modal verb", "role": "2nd-sg. present of 'wollen'", "meaning": "want to"},
    "wollen": {"base": "wollen", "pos": "modal verb", "role": "infinitive / plural / formal present of 'wollen'", "meaning": "want to"},
    "mag": {"base": "mögen", "pos": "modal verb", "role": "1st/3rd-sg. present of 'mögen'", "meaning": "like(s)"},
    "möchte": {"base": "mögen", "pos": "modal verb", "role": "polite Subjunctive II form ('would like')", "meaning": "would like"},
    "möchten": {"base": "mögen", "pos": "modal verb", "role": "plural/formal polite form ('would like')", "meaning": "would like"},
    # Prepositions (with case government)
    "durch": {"base": "durch", "pos": "preposition", "role": "accusative preposition (always triggers accusative case)", "meaning": "through"},
    "für": {"base": "für", "pos": "preposition", "role": "accusative preposition (always triggers accusative case)", "meaning": "for"},
    "gegen": {"base": "gegen", "pos": "preposition", "role": "accusative preposition", "meaning": "against / around"},
    "ohne": {"base": "ohne", "pos": "preposition", "role": "accusative preposition", "meaning": "without"},
    "um": {"base": "um", "pos": "preposition", "role": "accusative preposition (clock time 'at' / 'around')", "meaning": "at / around"},
    "aus": {"base": "aus", "pos": "preposition", "role": "dative preposition (always triggers dative case)", "meaning": "from / out of"},
    "außer": {"base": "außer", "pos": "preposition", "role": "dative preposition", "meaning": "except / besides"},
    "bei": {"base": "bei", "pos": "preposition", "role": "dative preposition ('at / near / with')", "meaning": "at / with / near"},
    "mit": {"base": "mit", "pos": "preposition", "role": "dative preposition (always triggers dative case)", "meaning": "with"},
    "nach": {"base": "nach", "pos": "preposition", "role": "dative preposition ('to' cities/countries, 'after')", "meaning": "after / to"},
    "seit": {"base": "seit", "pos": "preposition", "role": "dative preposition (time duration ongoing into present)", "meaning": "since / for"},
    "von": {"base": "von", "pos": "preposition", "role": "dative preposition ('from / of / by')", "meaning": "from / of"},
    "zu": {"base": "zu", "pos": "preposition", "role": "dative preposition ('to' people/places) or infinitive marker", "meaning": "to / too"},
    "zum": {"base": "zu + dem", "pos": "preposition + article", "role": "contraction of dative 'zu + dem' (masc./neuter)", "meaning": "to the"},
    "zur": {"base": "zu + der", "pos": "preposition + article", "role": "contraction of dative 'zu + der' (feminine)", "meaning": "to the"},
    "vom": {"base": "von + dem", "pos": "preposition + article", "role": "contraction of dative 'von + dem'", "meaning": "from the"},
    "beim": {"base": "bei + dem", "pos": "preposition + article", "role": "contraction of dative 'bei + dem'", "meaning": "at the / while"},
    "an": {"base": "an", "pos": "two-way preposition", "role": "acc. (motion toward) or dat. (static location 'at/on')", "meaning": "at / on"},
    "am": {"base": "an + dem", "pos": "preposition + article", "role": "contraction of 'an + dem' (dative)", "meaning": "at the / on"},
    "auf": {"base": "auf", "pos": "two-way preposition", "role": "acc. (onto) or dat. (resting on top of)", "meaning": "on / onto / at"},
    "in": {"base": "in", "pos": "two-way preposition", "role": "acc. (into) or dat. (inside)", "meaning": "in / into"},
    "im": {"base": "in + dem", "pos": "preposition + article", "role": "contraction of 'in + dem' (dative)", "meaning": "in the"},
    "ins": {"base": "in + das", "pos": "preposition + article", "role": "contraction of 'in + das' (accusative)", "meaning": "into the"},
    "über": {"base": "über", "pos": "two-way preposition", "role": "acc. (over/about) or dat. (above)", "meaning": "over / about"},
    "unter": {"base": "unter", "pos": "two-way preposition", "role": "acc. (underward) or dat. (underneath)", "meaning": "under / among"},
    "vor": {"base": "vor", "pos": "two-way preposition", "role": "acc. (in front of, motion) or dat. (in front of / ago)", "meaning": "in front of / before / ago"},
    "zwischen": {"base": "zwischen", "pos": "two-way preposition", "role": "acc. (movement between) or dat. (location between)", "meaning": "between"},
    "hinter": {"base": "hinter", "pos": "two-way preposition", "role": "acc. or dat. ('behind')", "meaning": "behind"},
    "neben": {"base": "neben", "pos": "two-way preposition", "role": "acc. or dat. ('next to')", "meaning": "next to / beside"},
    "wegen": {"base": "wegen", "pos": "preposition", "role": "genitive preposition (often dative in spoken German)", "meaning": "because of"},
    "während": {"base": "während", "pos": "preposition / conjunction", "role": "genitive preposition ('during') or subordinating conjunction ('while')", "meaning": "during / while"},
    # Conjunctions
    "und": {"base": "und", "pos": "conjunction", "role": "coordinating conjunction (does not change V2 word order)", "meaning": "and"},
    "aber": {"base": "aber", "pos": "conjunction", "role": "coordinating conjunction (does not change word order)", "meaning": "but / however"},
    "oder": {"base": "oder", "pos": "conjunction", "role": "coordinating conjunction", "meaning": "or"},
    "denn": {"base": "denn", "pos": "conjunction", "role": "coordinating conjunction ('because/for' — keeps V2 word order)", "meaning": "because / for"},
    "sondern": {"base": "sondern", "pos": "conjunction", "role": "coordinating conjunction ('but rather', after a negation)", "meaning": "but rather"},
    "weil": {"base": "weil", "pos": "conjunction", "role": "subordinating conjunction — pushes conjugated verb to the end", "meaning": "because"},
    "dass": {"base": "dass", "pos": "conjunction", "role": "subordinating conjunction — pushes conjugated verb to the end", "meaning": "that"},
    "wenn": {"base": "wenn", "pos": "conjunction", "role": "subordinating conjunction — pushes conjugated verb to the end", "meaning": "if / when"},
    "als": {"base": "als", "pos": "conjunction / particle", "role": "subordinating ('when' single past event) or comparison ('than')", "meaning": "when / than / as"},
    "ob": {"base": "ob", "pos": "conjunction", "role": "subordinating conjunction (indirect yes/no — verb goes to end)", "meaning": "whether / if"},
    "obwohl": {"base": "obwohl", "pos": "conjunction", "role": "subordinating conjunction — pushes conjugated verb to the end", "meaning": "although"},
    "damit": {"base": "damit", "pos": "conjunction", "role": "subordinating conjunction ('so that' — verb goes to end)", "meaning": "so that"},
    # High-frequency adverbs, question words, negation, greetings
    "nicht": {"base": "nicht", "pos": "adverb / negation", "role": "negates verbs, adjectives, or whole clauses", "meaning": "not"},
    "ja": {"base": "ja", "pos": "particle / adverb", "role": "affirmative answer ('yes') or modal particle ('after all')", "meaning": "yes"},
    "nein": {"base": "nein", "pos": "particle", "role": "negative answer", "meaning": "no"},
    "doch": {"base": "doch", "pos": "particle / adverb", "role": "contradicts a negative question ('yes, on the contrary') or softens", "meaning": "yes (contrary) / indeed"},
    "wie": {"base": "wie", "pos": "interrogative / adverb", "role": "question word ('how') or comparison ('as / like')", "meaning": "how / like / as"},
    "was": {"base": "was", "pos": "interrogative", "role": "question word ('what')", "meaning": "what"},
    "wer": {"base": "wer", "pos": "interrogative", "role": "question word ('who' — nominative)", "meaning": "who"},
    "wen": {"base": "wer", "pos": "interrogative", "role": "question word ('whom' — accusative)", "meaning": "whom"},
    "wem": {"base": "wer", "pos": "interrogative", "role": "question word ('to whom' — dative)", "meaning": "to whom"},
    "wo": {"base": "wo", "pos": "interrogative", "role": "question word ('where' — static location)", "meaning": "where"},
    "wohin": {"base": "wohin", "pos": "interrogative", "role": "question word ('where to' — direction)", "meaning": "where to"},
    "woher": {"base": "woher", "pos": "interrogative", "role": "question word ('where from' — origin)", "meaning": "where from"},
    "wann": {"base": "wann", "pos": "interrogative", "role": "question word ('when')", "meaning": "when"},
    "warum": {"base": "warum", "pos": "interrogative", "role": "question word ('why')", "meaning": "why"},
    "sehr": {"base": "sehr", "pos": "adverb", "role": "degree adverb modifying adjectives/adverbs", "meaning": "very"},
    "gut": {"base": "gut", "pos": "adjective / adverb", "role": "predicate adjective or adverb", "meaning": "good / well"},
    "auch": {"base": "auch", "pos": "adverb", "role": "additive adverb", "meaning": "also / too"},
    "noch": {"base": "noch", "pos": "adverb", "role": "temporal/additive adverb ('still / yet / else')", "meaning": "still / yet"},
    "schon": {"base": "schon", "pos": "adverb", "role": "temporal adverb", "meaning": "already"},
    "hier": {"base": "hier", "pos": "adverb", "role": "place adverb", "meaning": "here"},
    "dort": {"base": "dort", "pos": "adverb", "role": "place adverb", "meaning": "there"},
    "da": {"base": "da", "pos": "adverb / conjunction", "role": "place adverb ('there') or causal conjunction ('since')", "meaning": "there / since"},
    "heute": {"base": "heute", "pos": "adverb", "role": "time adverb", "meaning": "today"},
    "morgen": {"base": "morgen", "pos": "adverb", "role": "time adverb ('tomorrow'; capitalized 'Morgen' = 'morning')", "meaning": "tomorrow / morning"},
    "gestern": {"base": "gestern", "pos": "adverb", "role": "time adverb", "meaning": "yesterday"},
    "immer": {"base": "immer", "pos": "adverb", "role": "frequency adverb", "meaning": "always"},
    "oft": {"base": "oft", "pos": "adverb", "role": "frequency adverb", "meaning": "often"},
    "bitte": {"base": "bitte", "pos": "expression", "role": "politeness particle ('please / you're welcome')", "meaning": "please / you're welcome"},
    "danke": {"base": "danke", "pos": "expression", "role": "expression of thanks", "meaning": "thank you"},
}

SUBORDINATING_CONJS = {"weil", "dass", "wenn", "ob", "obwohl", "damit", "während", "bevor", "nachdem", "seitdem", "sobald"}
COORDINATING_CONJS = {"und", "aber", "oder", "denn", "sondern"}
MODAL_FORMS = {"kann", "kannst", "können", "könnt", "könnte", "muss", "musst", "müssen", "müsst", "musste", "darf", "darfst", "dürfen", "dürft", "soll", "sollst", "sollen", "sollt", "will", "willst", "wollen", "wollt", "mag", "magst", "mögen", "möchte", "möchtest", "möchten", "möchtet"}
QUESTION_WORDS = {"wer", "wen", "wem", "wessen", "was", "wie", "wo", "wohin", "woher", "wann", "warum", "wieso", "weshalb", "welcher", "welche", "welches", "welchen"}


def parse_appendix_a_verbs() -> list[dict[str, Any]]:
    """Extract structured verb conjugation blocks from Appendix A (`37_bapp01.html`)."""
    path = OEBPS / "37_9781118491409-bapp01.html"
    soup = BeautifulSoup(path.read_text(encoding="utf-8"), "html.parser")
    story = soup.find("div", class_="story")
    if not story:
        return []
    inner = story.find("div", class_="story") or story
    blocks = inner.find_all("p", recursive=False)

    verbs: list[dict[str, Any]] = []
    current_category = "Verb Conjugations"
    current_anchor = "a2"

    i = 0
    while i < len(blocks):
        el = blocks[i]
        cls = el.get("class", [])
        if el.get("id"):
            current_anchor = el["id"]
        if "heading1" in cls or "heading2" in cls:
            current_category = " ".join(el.get_text(" ", strip=True).split())
            i += 1
            continue

        if "heading" in cls:
            header_txt = " ".join(el.get_text(" ", strip=True).split())
            m = re.match(r"^([a-zäöüßA-ZÄÖÜ\s-]+?)\s*\(([^)]+)\)$", header_txt)
            # Only treat as verb block if followed by .unnumbered lines containing conjugation fields
            if m and i + 1 < len(blocks) and any(
                c in (blocks[i + 1].get("class") or []) for c in ("unnumbered", "unnumbered-last")
            ):
                infinitive = m.group(1).strip()
                english = m.group(2).strip()
                fields: dict[str, str] = {}
                j = i + 1
                while j < len(blocks) and any(
                    c in (blocks[j].get("class") or []) for c in ("unnumbered", "unnumbered-last")
                ):
                    line = " ".join(blocks[j].get_text(" ", strip=True).replace("\u00ad", "").split())
                    if ":" in line:
                        k, _, v = line.partition(":")
                        fields[k.strip()] = v.strip()
                    j += 1

                # Parse Auxiliary Verb & Past Participle when combined (`gewohnt; Auxiliary Verb: haben`)
                past_part = fields.get("Past Participle")
                aux = fields.get("Auxiliary Verb")
                if past_part and "Auxiliary Verb:" in past_part:
                    pp_part, _, aux_part = past_part.partition(";")
                    past_part = pp_part.strip()
                    aux = aux_part.replace("Auxiliary Verb:", "").strip()

                present_key = next((k for k in fields if k.startswith("Present") and "Stem" not in k and "Subjunctive" not in k and "Vowel" not in k), None)
                subj_key = next((k for k in fields if "Subjunctive" in k), None)

                verbs.append(
                    {
                        "infinitive": infinitive,
                        "english": english,
                        "category": current_category,
                        "anchor": current_anchor,
                        "stem": fields.get("Present-Tense Stem"),
                        "vowelChange": next((fields[k] for k in fields if "Vowel Change" in k), None),
                        "present": fields.get(present_key) if present_key else None,
                        "simplePast": fields.get("Simple Past"),
                        "pastParticiple": past_part,
                        "auxiliary": aux,
                        "presentSubjunctive": fields.get(subj_key) if subj_key else None,
                        "imperative": fields.get("Imperative"),
                        "source": "Appendix A",
                    }
                )
                i = j
                continue
        i += 1

    return verbs


def parse_mini_dictionaries() -> dict[str, dict[str, Any]]:
    """Parse Appendix B (DE->EN) and Appendix C (EN->DE) into a normalized lexicon map."""
    lexicon: dict[str, dict[str, Any]] = {}

    def add_entry(german: str, english: str, gender_code: str | None, phonetic: str | None, source: str) -> None:
        clean_de = " ".join(german.split()).strip()
        if not clean_de:
            return
        key = clean_de.lower()
        article_map = {"m": "der", "f": "die", "n": "das", "pl": "die (pl)"}
        gender_map = {"m": "masculine", "f": "feminine", "n": "neuter", "pl": "plural"}
        article = article_map.get(gender_code or "")
        gender = gender_map.get(gender_code or "")
        pos = "noun" if gender else ("verb" if english.startswith("to ") else "vocabulary")

        existing = lexicon.get(key)
        if existing:
            if english and english not in existing["english"]:
                existing["english"] = f"{existing['english']}; {english}"
            if source not in existing["sources"]:
                existing["sources"].append(source)
            return

        lexicon[key] = {
            "german": clean_de,
            "baseForm": clean_de,
            "article": article,
            "gender": gender,
            "plural": None,
            "pos": pos,
            "phonetic": phonetic,
            "english": english,
            "sources": [source],
            "provenance": "textbook",
            "occurrences": [],
        }

    # Appendix B: German-English
    bapp02 = BeautifulSoup((OEBPS / "38_9781118491409-bapp02.html").read_text(encoding="utf-8"), "html.parser")
    for p in bapp02.find_all("p", class_="mini-dict-normal"):
        txt = " ".join(p.get_text(" ", strip=True).replace("\u00ad", "").split())
        bolds = p.find_all(class_="zcheltbold")
        if not bolds:
            continue
        german = " ".join(bolds[0].get_text(" ", strip=True).replace("\u00ad", "").split())
        head_part, _, eng_part = txt.partition(":")
        m_ph = re.search(r"\(([^)]+)\)", head_part)
        phonetic = m_ph.group(1).strip() if m_ph else None
        m_gen = re.search(r"\)\s*(m|f|n|pl)\b", head_part)
        gender_code = m_gen.group(1) if m_gen else None
        add_entry(german, eng_part.strip(), gender_code, phonetic, "Appendix B")

    # Appendix C: English-German (captures any words not already in Appendix B)
    bapp03 = BeautifulSoup((OEBPS / "39_9781118491409-bapp03.html").read_text(encoding="utf-8"), "html.parser")
    for p in bapp03.find_all("p", class_="mini-dict-normal"):
        txt = " ".join(p.get_text(" ", strip=True).replace("\u00ad", "").split())
        bolds = p.find_all(class_="zcheltbold")
        if not bolds:
            continue
        eng_part, _, de_tail = txt.partition(":")
        german = " ".join(bolds[0].get_text(" ", strip=True).replace("\u00ad", "").split())
        m_ph = re.search(r"\(([^)]+)\)", de_tail)
        phonetic = m_ph.group(1).strip() if m_ph else None
        m_gen = re.search(r"\)\s*(m|f|n|pl)\b", de_tail)
        gender_code = m_gen.group(1) if m_gen else None
        add_entry(german, eng_part.strip(), gender_code, phonetic, "Appendix C")

    return lexicon


def strip_leading_article(phrase: str) -> tuple[str | None, str]:
    parts = phrase.strip().split()
    if len(parts) == 2 and parts[0].lower() in ("der", "die", "das", "ein", "eine"):
        return parts[0].lower(), parts[1]
    return None, phrase


def enrich_lexicon_from_segments(lexicon: dict[str, dict[str, Any]], seg_files: list[Path]) -> None:
    """Merge textbook word/phrase glosses from chapters into the unified lexicon."""
    for sf in seg_files:
        data = json.loads(sf.read_text(encoding="utf-8"))
        for seg in data.get("segments", []):
            if seg.get("translationProvenance") != "textbook":
                continue
            ctype = seg.get("contentType")
            if ctype not in ("word", "phrase", "table_cell", "verb_entry"):
                continue
            raw_de = seg["german"].strip()
            eng = (seg.get("textbookTranslation") or "").strip()
            if not eng or len(raw_de.split()) > 3:
                continue

            art, noun_stem = strip_leading_article(raw_de)
            key = noun_stem.lower() if art else raw_de.lower()
            gender_from_art = {"der": "masculine", "die": "feminine", "das": "neuter"}.get(art or "")

            occ = {
                "chapterId": seg["chapterId"],
                "sectionAnchor": seg["sectionAnchor"],
                "contextualMeaning": eng,
                "segmentId": seg["id"],
            }

            if key in lexicon:
                entry = lexicon[key]
                if not entry["article"] and art in ("der", "die", "das"):
                    entry["article"] = art
                    entry["gender"] = gender_from_art
                    entry["pos"] = "noun"
                if not entry["phonetic"] and seg.get("phoneticGuide"):
                    entry["phonetic"] = seg["phoneticGuide"]
                if len(entry["occurrences"]) < 8:
                    entry["occurrences"].append(occ)
            else:
                lexicon[key] = {
                    "german": noun_stem if art else raw_de,
                    "baseForm": noun_stem if art else raw_de,
                    "article": art if art in ("der", "die", "das") else None,
                    "gender": gender_from_art or None,
                    "plural": None,
                    "pos": "noun" if gender_from_art else ("verb" if eng.startswith("to ") else "vocabulary"),
                    "phonetic": seg.get("phoneticGuide"),
                    "english": eng,
                    "sources": [seg["sourceFile"]],
                    "provenance": "textbook",
                    "occurrences": [occ],
                }


def build_verb_form_index(verbs: list[dict[str, Any]]) -> dict[str, dict[str, str]]:
    """Map conjugated verb forms from Appendix A to their infinitive and tense info."""
    form_map: dict[str, dict[str, str]] = {}
    persons = ["1st sg. (ich)", "2nd sg. (du)", "3rd sg. (er/sie/es)", "1st pl. (wir)", "2nd pl. (ihr)", "3rd pl. (sie)", "formal (Sie)"]

    for v in verbs:
        inf = v["infinitive"]
        eng = v["english"]
        aux = v.get("auxiliary") or ""
        form_map[inf.lower()] = {
            "infinitive": inf,
            "role": f"verb infinitive ({eng})" + (f" [aux: {aux}]" if aux else ""),
            "meaning": eng,
        }
        if v.get("present"):
            parts = [p.strip() for p in v["present"].split(",")]
            for idx, form in enumerate(parts):
                f_clean = form.lower()
                if f_clean and f_clean not in form_map:
                    pers = persons[idx] if idx < len(persons) else "present"
                    form_map[f_clean] = {
                        "infinitive": inf,
                        "role": f"present tense ({pers}) of '{inf}'",
                        "meaning": eng,
                    }
        if v.get("simplePast"):
            parts = [p.strip() for p in v["simplePast"].split(",")]
            for idx, form in enumerate(parts):
                f_clean = form.lower()
                if f_clean and f_clean not in form_map:
                    pers = persons[idx] if idx < len(persons) else "simple past"
                    form_map[f_clean] = {
                        "infinitive": inf,
                        "role": f"simple past ({pers}) of '{inf}'",
                        "meaning": eng,
                    }
        if v.get("pastParticiple"):
            pp = v["pastParticiple"].lower()
            form_map[pp] = {
                "infinitive": inf,
                "role": f"past participle of '{inf}' (used with '{aux or 'haben/sein'}' for present perfect)",
                "meaning": eng,
            }
    return form_map


def lookup_token(
    raw_token: str,
    lexicon: dict[str, dict[str, Any]],
    verb_forms: dict[str, dict[str, str]],
) -> dict[str, Any]:
    """Resolve a single German token into its grammatical role and English meaning."""
    clean = raw_token.strip(".,!?;:\"'“”„()[]/…")
    lower = clean.lower()

    if not clean:
        return {"token": raw_token, "baseForm": None, "article": None, "gender": None, "pos": "punctuation", "grammarRole": None, "meaning": None, "provenance": "none"}

    # Special distinction: capitalized `Sie` vs lowercase `sie`
    if clean == "Sie":
        return {
            "token": clean,
            "baseForm": "Sie",
            "article": None,
            "gender": None,
            "pos": "pronoun",
            "grammarRole": "formal 'you' (singular or plural; always capitalized)",
            "meaning": "you (formal)",
            "provenance": "grammar_core",
        }
    if clean == "Ihr":
        return {
            "token": clean,
            "baseForm": "Ihr",
            "article": None,
            "gender": None,
            "pos": "possessive",
            "grammarRole": "formal possessive determiner ('your', always capitalized)",
            "meaning": "your (formal)",
            "provenance": "grammar_core",
        }

    # 1. Closed-class grammar word
    if lower in GRAMMAR_WORDS:
        gw = GRAMMAR_WORDS[lower]
        return {
            "token": clean,
            "baseForm": gw["base"],
            "article": None,
            "gender": None,
            "pos": gw["pos"],
            "grammarRole": gw["role"],
            "meaning": gw["meaning"],
            "provenance": "grammar_core",
        }

    # 2. Appendix A conjugated verb form
    if lower in verb_forms:
        vf = verb_forms[lower]
        return {
            "token": clean,
            "baseForm": vf["infinitive"],
            "article": None,
            "gender": None,
            "pos": "verb",
            "grammarRole": vf["role"],
            "meaning": vf["meaning"],
            "provenance": "Appendix A",
        }

    # 3. Direct textbook lexicon lookup
    if lower in lexicon:
        entry = lexicon[lower]
        role = (
            f"{entry['gender']} noun ({entry['article']} {entry['german']})"
            if entry.get("article")
            else entry["pos"]
        )
        return {
            "token": clean,
            "baseForm": entry["baseForm"],
            "article": entry.get("article"),
            "gender": entry.get("gender"),
            "pos": entry["pos"],
            "grammarRole": role,
            "meaning": entry["english"],
            "provenance": entry["sources"][0] if entry["sources"] else "textbook",
        }

    # 4. Light morphological verb-stem fallback (-e, -st, -t, -en -> infinitive in lexicon)
    if clean[0].islower():
        for suffix in ("st", "en", "te", "ten", "e", "t"):
            if lower.endswith(suffix) and len(lower) > len(suffix) + 2:
                stem = lower[: -len(suffix)]
                for cand in (stem + "en", stem + "n"):
                    if cand in lexicon:
                        entry = lexicon[cand]
                        return {
                            "token": clean,
                            "baseForm": entry["baseForm"],
                            "article": None,
                            "gender": None,
                            "pos": "verb",
                            "grammarRole": f"conjugated form (ending -{suffix}) of '{entry['german']}'",
                            "meaning": entry["english"],
                            "provenance": "morphology+lexicon",
                        }

    # 5. Capitalized noun fallback (try plural/dative -n/-en/-e/-s stripping)
    if clean[0].isupper():
        for suffix in ("en", "n", "e", "s", "er"):
            if lower.endswith(suffix) and len(lower) > len(suffix) + 2:
                cand = lower[: -len(suffix)]
                if cand in lexicon and lexicon[cand].get("article"):
                    entry = lexicon[cand]
                    return {
                        "token": clean,
                        "baseForm": entry["baseForm"],
                        "article": entry.get("article"),
                        "gender": entry.get("gender"),
                        "pos": "noun (inflected/plural)",
                        "grammarRole": f"inflected/plural form of {entry['article']} {entry['german']}",
                        "meaning": entry["english"],
                        "provenance": "morphology+lexicon",
                    }

    return {
        "token": clean,
        "baseForm": clean,
        "article": None,
        "gender": None,
        "pos": "noun" if clean[0].isupper() else "unknown",
        "grammarRole": "capitalized noun (check textbook context)" if clean[0].isupper() else "unmatched token (needs review)",
        "meaning": None,
        "provenance": "none",
    }


def analyze_sentence_grammar(
    text: str,
    tokens: list[dict[str, Any]],
) -> tuple[str, list[str], list[str]]:
    """Detect sentence structure pattern, grammar topic IDs, and plain-English notes."""
    words_lower = [t["token"].lower() for t in tokens if t["token"]]
    topic_ids: list[str] = []
    notes: list[str] = []
    pattern = "Standard statement (V2: Subject/Topic + conjugated verb in position 2)"

    if not words_lower:
        return pattern, topic_ids, notes

    # Detect articles & cases
    if any(w in {"der", "die", "das", "den", "dem", "des", "ein", "eine", "einen", "einem", "einer", "kein", "keine"} for w in words_lower):
        topic_ids.append("articles-and-gender")
    if any(w in {"den", "einen", "keinen", "mich", "dich", "ihn"} for w in words_lower):
        topic_ids.append("accusative")
        notes.append("Accusative case marks the direct object (e.g., masculine 'der/ein' changes to 'den/einen').")
    if any(w in {"dem", "einem", "keinem", "mir", "dir", "ihm", "ihnen", "zum", "zur", "beim", "vom"} for w in words_lower):
        topic_ids.append("dative")
        notes.append("Dative case marks the indirect object ('to/for whom') or follows dative prepositions.")

    # Detect questions
    if text.strip().endswith("?"):
        topic_ids.append("questions")
        if words_lower[0] in QUESTION_WORDS:
            pattern = f"W-Question: Question word ('{words_lower[0]}') + conjugated verb (position 2) + subject"
            notes.append("In German information questions, the question word comes first and the conjugated verb stays in position 2.")
        else:
            pattern = "Yes/No Question (V1): Conjugated verb in position 1 + subject"
            notes.append("German yes/no questions invert word order by placing the conjugated verb first (no 'do/does' helper needed).")

    # Detect subordinating conjunctions
    sub_found = [w for w in words_lower if w in SUBORDINATING_CONJS]
    if sub_found:
        topic_ids.append("word-order")
        pattern = f"Subordinate clause ('{sub_found[0]}'): conjugated verb pushed to the end"
        notes.append(f"'{sub_found[0]}' is a subordinating conjunction — it kicks the conjugated verb to the very end of its clause.")

    # Detect modal bracket
    modal_found = [w for w in words_lower if w in MODAL_FORMS]
    if modal_found:
        topic_ids.append("modal-verbs")
        pattern = "Modal bracket: Subject + modal verb (pos. 2) + ... + main verb infinitive (end)"
        notes.append(f"'{modal_found[0]}' is a modal helper verb in position 2; the main action verb moves to the end in its base (infinitive) form.")

    # Detect negation
    if "nicht" in words_lower or any(w.startswith("kein") for w in words_lower):
        topic_ids.append("negation")
        notes.append("Negation uses 'kein-' before nouns without 'the', and 'nicht' for verbs, adjectives, or whole statements.")

    # Detect reflexive
    if any(w in {"sich", "mich", "dich", "uns", "euch"} for w in words_lower):
        topic_ids.append("reflexive-verbs")

    # Detect future/perfect/subjunctive
    if any(w in {"werde", "wirst", "wird", "werden"} for w in words_lower):
        topic_ids.append("future-tense")
    if any(w in {"würde", "würden", "hätte", "wäre", "könnte"} for w in words_lower):
        topic_ids.append("subjunctive")
    if any(t.get("grammarRole", "").startswith("past participle") for t in tokens):
        topic_ids.append("present-perfect")
        notes.append("Present perfect ('Perfekt') pairs conjugated 'haben'/'sein' in position 2 with the past participle at the end.")

    if not topic_ids:
        topic_ids.append("word-order")

    # Deduplicate while preserving order
    dedup_topics = list(dict.fromkeys(topic_ids))
    return pattern, dedup_topics, notes


def main() -> None:
    parser = argparse.ArgumentParser(description="Build Phase 4 lexicon, verb tables, and segment comprehension")
    parser.add_argument("--force", action="store_true", help="Re-process all segment files")
    args = parser.parse_args()

    verbs = parse_appendix_a_verbs()
    (DATA_DIR / "verbs.json").write_text(
        json.dumps({"count": len(verbs), "verbs": verbs}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    lexicon = parse_mini_dictionaries()
    seg_files = sorted(SEGMENTS_DIR.glob("*.json"))
    enrich_lexicon_from_segments(lexicon, seg_files)

    # Also store sorted lexicon entries list
    lex_list = sorted(lexicon.values(), key=lambda x: x["german"].lower())
    (DATA_DIR / "lexicon.json").write_text(
        json.dumps({"count": len(lex_list), "entries": lex_list}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    verb_forms = build_verb_form_index(verbs)

    manifest: dict[str, Any] = {"version": 1, "lastUpdated": None, "files": {}}
    if MANIFEST_PATH.exists() and not args.force:
        try:
            manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
        except Exception:
            pass

    for sf in seg_files:
        raw_bytes = sf.read_bytes()
        f_hash = hashlib.sha256(raw_bytes).hexdigest()
        prev = manifest["files"].get(sf.name)
        if not args.force and prev and prev.get("status") == "completed" and prev.get("sha256") == f_hash:
            continue

        data = json.loads(raw_bytes.decode("utf-8"))
        segments = data.get("segments", [])

        for seg in segments:
            g_text = seg["german"]
            raw_tokens = re.findall(r"[A-Za-zÄÖÜäöüß\-']+", g_text)
            breakdown = [lookup_token(tok, lexicon, verb_forms) for tok in raw_tokens]
            seg["wordBreakdown"] = breakdown

            ctype = seg["contentType"]
            if ctype in ("sentence", "dialogue_line", "phrase", "heading"):
                pattern, g_topics, g_notes = analyze_sentence_grammar(g_text, breakdown)
                seg["structurePattern"] = pattern
                seg["grammarRefs"] = g_topics
                seg["explanationNotes"] = g_notes
            else:
                seg["structurePattern"] = None
                seg["grammarRefs"] = []
                seg["explanationNotes"] = []

            # Translation enrichment ONLY when textbookTranslation is absent
            if seg.get("translationProvenance") == "textbook" and seg.get("textbookTranslation"):
                seg["appTranslation"] = None
                seg["status"] = "extracted"
                seg["needsReview"] = False
            elif ctype in ("exercise", "answer") or "___" in g_text:
                seg["appTranslation"] = None
                seg["status"] = "needs_review"
                seg["needsReview"] = True
            else:
                # Try unambiguous textbook cross-reference first
                art, stem = strip_leading_article(g_text)
                lookup_key = stem.lower() if art else g_text.lower().strip(".,!?:;")
                if lookup_key in lexicon and lexicon[lookup_key]["english"]:
                    seg["appTranslation"] = lexicon[lookup_key]["english"]
                    seg["translationProvenance"] = "textbook_crossref"
                    seg["status"] = "translated"
                    seg["needsReview"] = True
                else:
                    # Token gloss assembly for words/phrases/short sentences when all content words resolve
                    resolved_meanings = [b["meaning"] for b in breakdown if b.get("meaning")]
                    if breakdown and len(resolved_meanings) == len(breakdown):
                        seg["appTranslation"] = " ".join(m.split("/")[0].strip() for m in resolved_meanings)
                        seg["translationProvenance"] = "generated"
                        seg["status"] = "translated"
                        seg["needsReview"] = True
                    else:
                        seg["appTranslation"] = None
                        seg["translationProvenance"] = "none"
                        seg["status"] = "needs_review"
                        seg["needsReview"] = True

        sf.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
        new_hash = hashlib.sha256(sf.read_bytes()).hexdigest()
        manifest["files"][sf.name] = {
            "sha256": new_hash,
            "status": "completed",
            "segmentsCount": len(segments),
            "processedAt": datetime.now(timezone.utc).isoformat(),
        }
        manifest["lastUpdated"] = datetime.now(timezone.utc).isoformat()
        MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")

    # Compute final Phase 4 audit
    prov_counts: dict[str, int] = {}
    status_counts: dict[str, int] = {}
    with_breakdown = 0
    total_segs = 0

    for sf in seg_files:
        data = json.loads(sf.read_text(encoding="utf-8"))
        for seg in data.get("segments", []):
            total_segs += 1
            p = seg.get("translationProvenance", "none")
            st = seg.get("status", "extracted")
            prov_counts[p] = prov_counts.get(p, 0) + 1
            status_counts[st] = status_counts.get(st, 0) + 1
            if seg.get("wordBreakdown"):
                with_breakdown += 1

    audit = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "appendixAVerbsCount": len(verbs),
        "unifiedLexiconCount": len(lex_list),
        "totalSegments": total_segs,
        "segmentsWithWordBreakdown": with_breakdown,
        "byTranslationProvenance": dict(sorted(prov_counts.items())),
        "byStatus": dict(sorted(status_counts.items())),
    }
    (DATA_DIR / "translation-audit.json").write_text(
        json.dumps(audit, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(json.dumps(audit, indent=2))


if __name__ == "__main__":
    main()
