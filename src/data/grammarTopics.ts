import type { GrammarTopic } from '../types/book';

/**
 * Structured 9-step Grammar Explanation Engine aligned to the textbook's
 * actual Book III, Book IV, and Appendix A chapters.
 */
export const GRAMMAR_TOPICS: GrammarTopic[] = [
  {
    id: 'articles-and-gender',
    title: 'Articles and Noun Gender',
    plainEnglishTerm: 'Grammatical gender & "the / a" words',
    sourceRef: { label: 'Book III, Ch. 2', chapterId: '21_9781118491409-bk03ch02', anchor: 'a2' },
    whatIsIt:
      'Every German noun belongs to one of three grammatical categories — masculine (der), feminine (die), or neuter (das) — and all plural nouns share die. An article is the small word before a noun ("the" or "a/an").',
    whyDoesItExist:
      'German uses articles and their endings to show who is doing what in a sentence, allowing more flexible word order than English.',
    howItWorks:
      'Learn every noun together with its definite article (der / die / das) rather than just the bare word. Noun endings give useful clues (e.g., -ung/-heit/-keit/-schaft/-ion are feminine; -chen/-lein are neuter), while in the plural every gender uses die.',
    rulesVsExceptions: {
      generalRule: 'Every singular German noun has one fixed grammatical gender (masculine, feminine, or neuter).',
      commonPattern: 'People/occupations often match biological gender (der Mann, die Frau), and endings like -ung (die Wohnung) or -chen (das Mädchen) strongly predict gender.',
      exceptions: 'Grammatical gender belongs to the word, not the object — e.g., das Mädchen (the girl) is neuter because of -chen, and der Löffel (spoon), die Gabel (fork), das Messer (knife) follow no semantic rule.',
    },
    examples: [
      { german: 'der Tisch / die Lampe / das Fenster', english: 'the table / the lamp / the window', note: 'Nominative definite articles for masc., fem., neuter.' },
      { german: 'die Fenster', english: 'the windows', note: 'All plural nouns use die in the nominative.' },
    ],
    howToRecognise: 'Look for capitalized nouns preceded by der/die/das/den/dem/des or ein/eine/einen/einem/einer/kein.',
    howToUse: 'Always memorize "article + noun + plural" together (e.g., das Fenster, die Fenster).',
    mistakesToAvoid: 'Assuming inanimate objects are always "das", or guessing gender from English meaning.',
    quickCheck: {
      prompt: 'Why is "das Mädchen" (the girl) neuter instead of feminine?',
      answer: 'Because the diminutive ending -chen always makes a noun grammatical neuter.',
      explanation: 'German gender attaches to word structure (morphology), especially suffixes like -chen and -lein.',
    },
  },
  {
    id: 'nominative',
    title: 'Nominative Case (Subject)',
    plainEnglishTerm: 'The "doer" of the action',
    sourceRef: { label: 'Book III, Ch. 2', chapterId: '21_9781118491409-bk03ch02', anchor: 'a12' },
    prerequisiteIds: ['articles-and-gender'],
    whatIsIt:
      'Case means the grammatical role a noun or pronoun plays in a sentence. The nominative case marks the subject — the person or thing performing the action (or being described after sein / werden).',
    whyDoesItExist:
      'Because German can move objects to the beginning of a sentence for emphasis, nominative articles tell the listener who is actually performing the action.',
    howItWorks:
      'Nominative uses the base dictionary articles: der (masc.), die (fem.), das (neuter), die (plural), and ein / eine / ein for "a/an".',
    rulesVsExceptions: {
      generalRule: 'The subject of every clause is in the nominative case.',
      commonPattern: 'Verbs like sein (to be), werden (to become), and heißen (to be called) take nominative on both sides (predicate nominative).',
      exceptions: 'Do not confuse "after the verb" with "accusative" — "Das ist ein Freund" stays nominative because "sein" links two descriptions of the same person.',
    },
    examples: [
      { german: 'Der Mann liest.', english: 'The man is reading.', note: 'Der Mann is doing the reading (subject).' },
      { german: 'Das ist mein Bruder.', english: 'That is my brother.', note: 'Both Das and mein Bruder are nominative with ist.' },
    ],
    howToRecognise: 'Ask "Who or what is doing the verb?" The answer is in the nominative.',
    howToUse: 'Use base articles (der/die/das, ein/eine/ein) and subject pronouns (ich, du, er, sie, es, wir, ihr, sie, Sie).',
    mistakesToAvoid: 'Using accusative "einen" after "ist" — say "Er ist ein guter Lehrer", not "einen guten Lehrer".',
    quickCheck: {
      prompt: 'In "Ich bin ein Student", what case is "ein Student"?',
      answer: 'Nominative.',
      explanation: 'The verb sein ("bin") equates the subject with a noun, so both stay in the nominative case.',
    },
  },
  {
    id: 'accusative',
    title: 'Accusative Case (Direct Object)',
    plainEnglishTerm: 'The direct receiver of the action',
    sourceRef: { label: 'Book III, Ch. 2', chapterId: '21_9781118491409-bk03ch02', anchor: 'a12' },
    prerequisiteIds: ['nominative'],
    whatIsIt:
      'The accusative case marks the direct object — the person or thing directly acted upon by the verb (or following an accusative preposition).',
    whyDoesItExist:
      'It distinguishes the receiver of an action from the doer, even when words are reordered: "Den Hund beißt der Mann" still means the man bites the dog.',
    howItWorks:
      'ONLY masculine singular changes from nominative to accusative: der → den, ein → einen, kein → keinen, mein → meinen. Feminine (die/eine), neuter (das/ein), and plural (die) stay unchanged.',
    rulesVsExceptions: {
      generalRule: 'Direct objects of most transitive verbs (haben, sehen, kaufen, essen, trinken, brauchen) take the accusative.',
      commonPattern: 'Masculine singular takes -n/-en on its article/determiner (den, einen, meinen) and pronouns change (ich→mich, du→dich, er→ihn).',
      exceptions: 'A small group of masculine "n-nouns" (e.g., der Student → den Studenten, der Herr → den Herrn) add -n/-en to the noun itself.',
    },
    examples: [
      { german: 'Ich kaufe einen Kaffee.', english: 'I am buying a coffee.', note: 'der Kaffee is masculine, so ein becomes einen.' },
      { german: 'Sie sieht das Buch.', english: 'She sees the book.', note: 'das Buch is neuter, so das stays das.' },
    ],
    howToRecognise: 'Ask "Whom or what is the verb acting on?" Look for den / einen / keinen / meinen or mich / dich / ihn.',
    howToUse: 'Start with the verb: if it takes a direct object (like haben or sehen), switch masculine singular articles from der/ein to den/einen.',
    mistakesToAvoid: 'Forgetting to change "ein" to "einen" after "Ich habe..." or "Ich möchte..." for masculine nouns.',
    quickCheck: {
      prompt: 'How do you say "I have a brother" (der Bruder)?',
      answer: 'Ich habe einen Bruder.',
      explanation: 'haben takes a direct object (accusative), and Bruder is masculine, so ein becomes einen.',
    },
  },
  {
    id: 'dative',
    title: 'Dative Case (Indirect Object)',
    plainEnglishTerm: 'The "to whom / for whom" receiver',
    sourceRef: { label: 'Book III, Ch. 2', chapterId: '21_9781118491409-bk03ch02', anchor: 'a12' },
    prerequisiteIds: ['nominative', 'accusative'],
    whatIsIt:
      'The dative case marks the indirect object — usually the person benefiting from or receiving an action ("to/for someone") — and follows dative verbs and dative prepositions.',
    whyDoesItExist:
      'German often expresses "to" or "for" directly in the article ending (dem / der / den) rather than adding a separate preposition.',
    howItWorks:
      'Definite articles shift to: dem (masc. & neuter), der (fem.), den + noun-n (plural). Indefinite/ein-words shift to: einem (masc./neuter), einer (fem.), keinen (plural).',
    rulesVsExceptions: {
      generalRule: 'In sentences with two objects ("I give the man the book"), the recipient is dative and the thing given is accusative.',
      commonPattern: 'Certain common verbs ALWAYS take a dative person without a direct object: helfen (help), danken (thank), gefallen (please/like), gehören (belong to), "Wie geht es Ihnen?"',
      exceptions: 'Plural nouns in dative add -n to the noun unless the plural already ends in -n or -s (mit den Kindern, mit den Autos).',
    },
    examples: [
      { german: 'Ich gebe dem Mann das Buch.', english: 'I give the book to the man.', note: 'dem Mann = dative indirect object; das Buch = accusative direct object.' },
      { german: 'Kann ich Ihnen helfen?', english: 'Can I help you?', note: 'helfen always triggers the dative pronoun Ihnen / dir / mir.' },
    ],
    howToRecognise: 'Look for dem, einem, der (with a feminine noun), mir, dir, ihm, ihr, uns, euch, Ihnen, or dative prepositions (mit, nach, bei, von, zu, aus, seit).',
    howToUse: 'First identify the verb or preposition; if it expresses "to/for someone" or uses a dative verb/preposition, switch articles to dem/der/dem/den.',
    mistakesToAvoid: 'Saying "Ich danke dich" — danken requires dative ("Ich danke dir / Ihnen").',
    quickCheck: {
      prompt: 'In "Ich helfe meiner Mutter", why is "meiner" used instead of "meine"?',
      answer: 'helfen is a dative verb, and feminine dative uses -er (meiner).',
      explanation: 'Even though Mutter is feminine, feminine singular shifts from die/meine to der/meiner in the dative.',
    },
  },
  {
    id: 'genitive',
    title: 'Genitive Case (Possession)',
    plainEnglishTerm: 'Showing ownership ("of the / \'s")',
    sourceRef: { label: 'Book III, Ch. 2', chapterId: '21_9781118491409-bk03ch02', anchor: 'a12' },
    prerequisiteIds: ['dative'],
    whatIsIt:
      'The genitive case shows possession or close association ("the color of the car", "my friend\'s house") and follows a few formal prepositions.',
    whyDoesItExist:
      'It links two nouns cleanly in written and formal German without needing "von + dative".',
    howItWorks:
      'Masculine & neuter use des / eines AND add -s or -es to the noun itself (des Mannes, des Kindes). Feminine & plural use der / einer with no ending on the noun.',
    rulesVsExceptions: {
      generalRule: 'The possessor noun follows the possessed noun and takes genitive endings.',
      commonPattern: 'One-syllable masculine/neuter nouns usually add -es (des Tages); multi-syllable nouns add -s (des Autos).',
      exceptions: 'In everyday spoken German, speakers frequently replace genitive with "von + dative" (das Haus von meinem Freund), and with proper names you put -s before the noun (Annas Buch).',
    },
    examples: [
      { german: 'das Auto meines Bruders', english: 'my brother\'s car', note: 'meines Bruders is masculine genitive (+ -s).' },
      { german: 'wegen des Wetters', english: 'because of the weather', note: 'wegen triggers genitive in standard written German.' },
    ],
    howToRecognise: 'Look for des + noun-(e)s, eines + noun-(e)s, or genitive prepositions (wegen, während, trotz, statt).',
    howToUse: 'Place the possessed item first, then des/der/meines/meiner + possessor (+ -s/-es for masc./neuter).',
    mistakesToAvoid: 'Adding an apostrophe before -s on names (write "Peters Buch", not "Peter\'s Buch").',
    quickCheck: {
      prompt: 'Which two genders add -(e)s to the noun in the genitive?',
      answer: 'Masculine and neuter singular nouns.',
      explanation: 'Feminine and plural nouns never take -(e)s in the genitive.',
    },
  },
  {
    id: 'personal-pronouns',
    title: 'Personal Pronouns & Formal/Informal "You"',
    plainEnglishTerm: 'I, you, he, she, it, we, they — and Sie vs. du/ihr',
    sourceRef: { label: 'Book III, Ch. 3', chapterId: '22_9781118491409-bk03ch03', anchor: 'a2' },
    whatIsIt:
      'Personal pronouns stand in for nouns (ich = I, er = he, etc.). German also distinguishes three words for "you": du (one friend/child), ihr (two+ friends/children), and Sie (formal singular or plural).',
    whyDoesItExist:
      'German marks social politeness and number directly in the pronoun, and pronouns change form by case (ich/mich/mir, du/dich/dir).',
    howItWorks:
      'Use Sie (always capitalized!) with strangers, coworkers, and officials. Use du with one close friend/family member, and ihr when addressing multiple friends. Notice "sie" (lowercase) means "she" or "they" depending on verb ending.',
    rulesVsExceptions: {
      generalRule: 'Pronouns change form across Nominative, Accusative, and Dative cases.',
      commonPattern: 'Sie (formal) always uses the plural -en verb ending and is always capitalized (Sie, Ihnen, Ihr).',
      exceptions: 'Because sie ("she"), sie ("they"), and Sie ("you" formal) share spelling, rely on capitalization (Sie vs. sie) and the verb ending (sie spricht = she speaks; sie sprechen = they speak).',
    },
    examples: [
      { german: 'Wie geht es Ihnen? / Wie geht es dir?', english: 'How are you? (formal / informal)', note: 'Ihnen and dir are dative pronouns.' },
      { german: 'Sie wohnt in Berlin. / Sie wohnen in Berlin.', english: 'She lives in Berlin. / You (or They) live in Berlin.', note: 'Verb ending (-t vs. -en) distinguishes she vs. you/they.' },
    ],
    howToRecognise: 'Watch verb endings with sie/Sie: -t means "she"; -en means "they" or formal "you".',
    howToUse: 'Default to Sie with adults you do not know well until invited to switch to du.',
    mistakesToAvoid: 'Using lowercase "sie" when addressing someone formally in writing, or mixing du and Sie in the same conversation.',
    quickCheck: {
      prompt: 'How do you address two close friends together in German?',
      answer: 'ihr (nominative), euch (accusative/dative).',
      explanation: 'du is singular informal; ihr is plural informal.',
    },
  },
  {
    id: 'possessives',
    title: 'Possessive Determiners (mein, dein, sein, ihr, unser, euer, Ihr)',
    plainEnglishTerm: 'Words like "my, your, his, her, our, their"',
    sourceRef: { label: 'Book III, Ch. 2', chapterId: '21_9781118491409-bk03ch02', anchor: 'a21' },
    prerequisiteIds: ['articles-and-gender'],
    whatIsIt:
      'Possessive determiners (often called possessive adjectives) show ownership before a noun: mein (my), dein (your sg.), sein (his/its), ihr (her), unser (our), euer (your pl.), ihr (their), Ihr (your formal).',
    whyDoesItExist:
      'They follow the exact same case-and-gender endings as "ein / kein" (called ein-words) so the listener still knows the noun\'s gender and role.',
    howItWorks:
      'Pick the stem based on the owner (mein = my, sein = his, ihr = her), then add the ending based on the gender, number, and case of the noun being owned!',
    rulesVsExceptions: {
      generalRule: 'All possessives take identical endings to ein/kein (including -e for fem./plural, -en for masc. acc., -em/-er for dative).',
      commonPattern: 'The stem depends on the owner; the ending depends on the noun that follows.',
      exceptions: 'When euer adds an ending (-e, -en, -em, -er), it drops the middle "e": euer → eure, euren, eurem, eurer.',
    },
    examples: [
      { german: 'Das ist mein Bruder und meine Schwester.', english: 'That is my brother and my sister.', note: 'Bruder (masc. nom.) = mein; Schwester (fem. nom.) = meine.' },
      { german: 'Ich besuche meinen Freund.', english: 'I am visiting my friend.', note: 'Masc. accusative adds -en: meinen.' },
    ],
    howToRecognise: 'Look for mein-/dein-/sein-/ihr-/unser-/eur-/Ihr- with ein-word endings.',
    howToUse: 'Step 1: choose owner stem (mein/ihr/...). Step 2: check the noun\'s gender and case and attach the ein-word ending.',
    mistakesToAvoid: 'Using "sein" for "her" or "ihr" for "his" — remember sein = his/its, ihr = her/their.',
    quickCheck: {
      prompt: 'Why does "euer" become "eure" in "eure Tasche" (feminine)?',
      answer: 'euer drops its internal -e- whenever an ending is added.',
      explanation: 'euer + -e becomes eure (same with uns(e)re optionally, though unsere is standard).',
    },
  },
  {
    id: 'adjective-endings',
    title: 'Adjective Endings (Declension)',
    plainEnglishTerm: 'Why adjectives add -e, -en, -er, -es',
    sourceRef: { label: 'Book III, Ch. 5', chapterId: '24_9781118491409-bk03ch05', anchor: 'a6' },
    prerequisiteIds: ['articles-and-gender', 'nominative', 'accusative', 'dative'],
    whatIsIt:
      'Declension means adding endings to words to reflect gender, number, and case. When an adjective sits directly IN FRONT of a noun ("the new car"), it takes an ending (-e, -en, -er, -es, -em).',
    whyDoesItExist:
      'If there is no article (or an uninflected ein-word), the adjective carries the gender/case signal itself.',
    howItWorks:
      '1) After "der/die/das" (weak endings): most take -en, except nominative singular (der gute, die gute, das gute) and fem./neuter accusative (die gute, das gute) which take -e. 2) After "ein/kein/mein" (mixed endings): if the ein-word has no ending (ein, mein), the adjective shows the gender (-er masc., -es neuter); otherwise -e/-en. 3) With NO article (strong): adjective takes the der-word ending itself!',
    rulesVsExceptions: {
      generalRule: 'Adjectives AFTER a verb ("Das Auto ist neu") NEVER take endings; adjectives BEFORE a noun ("das neue Auto") ALWAYS take endings.',
      commonPattern: 'In the dative and genitive (and all plural with der/ein/kein), preceded adjectives almost always end in -en.',
      exceptions: 'Adjectives ending in -el or -er like dunkel or teuer drop the -e- when adding an ending (dunkel → ein dunkler Raum; teuer → ein teures Auto).',
    },
    examples: [
      { german: 'der kalte Kaffee / ein kalter Kaffee', english: 'the cold coffee / a cold coffee', note: 'der already shows masc. (-r), so kalt takes -e; ein has no -r, so kalt takes -er.' },
      { german: 'mit dem neuen Auto', english: 'with the new car', note: 'Dative singular with der/dem always takes -en.' },
    ],
    howToRecognise: 'Check whether an adjective stands before a noun (takes ending) or after sein/werden/bleiben (no ending).',
    howToUse: 'Ask: is there a der-word, an ein-word, or no article before the adjective?',
    mistakesToAvoid: 'Adding endings to predicate adjectives ("Das Bier ist kaltes" — wrong; say "Das Bier ist kalt").',
    quickCheck: {
      prompt: 'Does "groß" take an ending in "Das Haus ist groß"?',
      answer: 'No — it comes after the verb "ist", not before a noun.',
      explanation: 'Only attributive adjectives (directly preceding a noun) are declined.',
    },
  },
  {
    id: 'verb-conjugation',
    title: 'Verb Conjugation Basics (Infinitive & Stems)',
    plainEnglishTerm: 'Changing verb endings to match the subject',
    sourceRef: { label: 'Book III, Ch. 3', chapterId: '22_9781118491409-bk03ch03', anchor: 'a6' },
    whatIsIt:
      'An infinitive is the base "to ..." dictionary form of a verb (e.g., lernen = to learn, usually ending in -en or -n). Conjugation means changing the verb ending (and sometimes stem vowel) to match who is doing the action and when.',
    whyDoesItExist:
      'Clear verb endings show person (I, you, he/she, we, they) and tense (present, past).',
    howItWorks:
      'Drop -en from the infinitive to get the stem (lern-). Then attach the personal ending: ich -e, du -st, er/sie/es -t, wir -en, ihr -t, sie/Sie -en.',
    rulesVsExceptions: {
      generalRule: 'Regular (weak) verbs keep their stem unchanged and add standard endings (-e, -st, -t, -en, -t, -en).',
      commonPattern: 'Stems ending in -d, -t, -fn, or -gn (like arbeiten) insert an extra -e- before -st and -t for pronunciation: du arbeitest, er arbeitet.',
      exceptions: 'Strong (irregular) verbs often change their stem vowel ONLY in du and er/sie/es (fahren → du fährst, er fährt; lesen → du liest, er liest); sein and haben are completely irregular.',
    },
    examples: [
      { german: 'lernen → ich lerne, du lernst, er lernt, wir lernen', english: 'to learn → I learn, you learn, he learns, we learn', note: 'Regular stem lern- + personal endings.' },
      { german: 'fahren → ich fahre, du fährst, er fährt', english: 'to drive → I drive, you drive, he drives', note: 'Stem-vowel change a → ä in 2nd/3rd sg.' },
    ],
    howToRecognise: 'Match the verb ending (-e, -st, -t, -en) to the subject.',
    howToUse: 'Identify the infinitive, find the stem, check if it is regular or has a du/er stem change, and add the ending.',
    mistakesToAvoid: 'Forgetting the -t ending for er/sie/es or applying stem vowel changes to wir/ihr/sie (ihr fahrt, NOT ihr fährt).',
    quickCheck: {
      prompt: 'What is the stem and 3rd-person singular (er/sie/es) form of "wohnen"?',
      answer: 'Stem: wohn-; form: er/sie/es wohnt.',
      explanation: 'Drop -en from wohnen to get wohn-, then add -t for er/sie/es.',
    },
  },
  {
    id: 'present-tense',
    title: 'Present Tense (Präsens)',
    plainEnglishTerm: 'Talking about now — and often the near future',
    sourceRef: { label: 'Book III, Ch. 3', chapterId: '22_9781118491409-bk03ch03', anchor: 'a10' },
    prerequisiteIds: ['verb-conjugation'],
    whatIsIt:
      'German has ONE present tense form where English has three: "ich lerne" covers "I learn", "I am learning", and "I do learn".',
    whyDoesItExist:
      'German expresses ongoing actions, habits, and scheduled future plans with one clean verb form plus context/time words.',
    howItWorks:
      'Conjugate the main verb in the present tense and place it in position 2. Never add "bin" before a verb like English "am learning".',
    rulesVsExceptions: {
      generalRule: 'One German present-tense verb expresses simple, progressive, and emphatic English present.',
      commonPattern: 'With a future time word (morgen, nächste Woche), German prefers the present tense over future "werden".',
      exceptions: 'With "seit" ("Ich wohne seit zwei Jahren hier"), German uses the present tense for an action that started in the past and continues now (English: "have been living").',
    },
    examples: [
      { german: 'Ich lerne Deutsch.', english: 'I learn / am learning German.', note: 'Never say "Ich bin lernen".' },
      { german: 'Morgen fliege ich nach München.', english: 'Tomorrow I am flying / will fly to Munich.', note: 'Present tense with future time word morgen.' },
    ],
    howToRecognise: 'A single conjugated verb in position 2 with no past/future auxiliary.',
    howToUse: 'Conjugate the verb directly for the subject; add "gerade" if you want to emphasize "right now".',
    mistakesToAvoid: 'Translating "I am learning" word-for-word as "Ich bin lerne".',
    quickCheck: {
      prompt: 'How do you say "I am reading a book" in German?',
      answer: 'Ich lese ein Buch.',
      explanation: 'German does not use sein + verb for progressive actions.',
    },
  },
  {
    id: 'modal-verbs',
    title: 'Modal Auxiliary Verbs',
    plainEnglishTerm: 'Helper verbs of ability, permission, necessity, and desire',
    sourceRef: { label: 'Book III, Ch. 6', chapterId: '25_9781118491409-bk03ch06', anchor: 'a2' },
    prerequisiteIds: ['verb-conjugation', 'word-order'],
    whatIsIt:
      'An auxiliary verb is a "helper" verb. The six German modal verbs modify another action: können (can), dürfen (may/allowed to), müssen (must/have to), sollen (should/supposed to), wollen (want to), mögen / möchte (like / would like).',
    whyDoesItExist:
      'They let you express attitude, politeness, obligation, and ability cleanly.',
    howItWorks:
      'Conjugate the modal in position 2 and send the main action verb to the VERY END of the sentence as an infinitive (the "sentence bracket"). Notice 1st-person (ich) and 3rd-person (er/sie/es) singular modal forms are identical and have NO -e/-t ending (ich kann, er kann).',
    rulesVsExceptions: {
      generalRule: 'Modal verb (conjugated, position 2) + middle information + main verb (infinitive, at the end).',
      commonPattern: 'Singular forms (ich/du/er) usually change stem vowel (können → kann), while plural forms (wir/ihr/sie/Sie) keep the infinitive vowel (wir können).',
      exceptions: 'sollen has no vowel change (ich soll, wir sollen). Also watch "nicht müssen" = "don\'t have to" (not "must not"), whereas "nicht dürfen" = "must not / not allowed to".',
    },
    examples: [
      { german: 'Ich kann heute nicht kommen.', english: 'I cannot come today.', note: 'kann in pos. 2; kommen at the end.' },
      { german: 'Sie dürfen hier nicht rauchen.', english: 'You must not / may not smoke here.', note: 'nicht dürfen expresses prohibition.' },
    ],
    howToRecognise: 'A short modal verb in position 2 paired with an -en infinitive at the end of the clause.',
    howToUse: 'Put the modal in position 2 (matching the subject) and push the action verb untouched to the end.',
    mistakesToAvoid: 'Translating "You must not" as "Du musst nicht" — "Du musst nicht" means "You don\'t have to"; use "Du darfst nicht" for "must not".',
    quickCheck: {
      prompt: 'Where does the second verb go in "Wir wollen morgen ins Kino gehen"?',
      answer: 'At the very end in its infinitive form ("gehen").',
      explanation: 'Modal verbs create a sentence bracket with the main infinitive at the end.',
    },
  },
  {
    id: 'imperative',
    title: 'Imperative Mood (Commands & Requests)',
    plainEnglishTerm: 'Telling or asking someone to do something',
    sourceRef: { label: 'Book III, Ch. 7', chapterId: '26_9781118491409-bk03ch07', anchor: 'a2' },
    prerequisiteIds: ['personal-pronouns', 'verb-conjugation'],
    whatIsIt:
      'The imperative is the command/request form of a verb ("Come in!", "Please wait!").',
    whyDoesItExist:
      'Because German has three ways to say "you" (du, ihr, Sie), it also has three command forms.',
    howItWorks:
      '1) Formal (Sie): verb + Sie ("Kommen Sie bitte!"). 2) Plural informal (ihr): ihr-form without "ihr" ("Kommt!"). 3) Singular informal (du): stem without -st and without "du" ("Komm!").',
    rulesVsExceptions: {
      generalRule: 'The verb comes FIRST in imperative sentences.',
      commonPattern: 'For du-commands of verbs with stem changes a→ä (fahren → du fährst), drop the umlaut (Fahr!); for e→i/ie (sprechen → du sprichst, lesen → du liest), KEEP the i/ie (Sprich! Lies!).',
      exceptions: 'sein is completely irregular in the imperative: Sei! (du), Seid! (ihr), Seien Sie! (Sie). Separable prefixes move to the end (Ruf mich an!).',
    },
    examples: [
      { german: 'Nehmen Sie doch bitte Platz!', english: 'Please take a seat! (formal)', note: 'Formal imperative keeps Sie after the verb.' },
      { german: 'Warte mal!', english: 'Wait a second! (informal sg.)', note: 'Stems ending in -t/-d keep the -e: Warte!' },
    ],
    howToRecognise: 'Verb in position 1 ending in an exclamation mark (or polite "bitte"), either followed by Sie or with no subject pronoun.',
    howToUse: 'Decide who you are addressing (du, ihr, or Sie) and put the matching imperative verb first.',
    mistakesToAvoid: 'Keeping "du" in an informal command ("Kommst du!" is a question/statement, not a command — say "Komm!").',
    quickCheck: {
      prompt: 'How do you politely tell a stranger "Speak slowly, please!" (sprechen)?',
      answer: 'Sprechen Sie bitte langsam!',
      explanation: 'Formal imperative uses the infinitive/Sie-form followed by Sie.',
    },
  },
  {
    id: 'separable-and-inseparable-verbs',
    title: 'Separable- & Inseparable-Prefix Verbs',
    plainEnglishTerm: 'Two-part verbs that split apart in a sentence',
    sourceRef: { label: 'Book III, Ch. 8', chapterId: '27_9781118491409-bk03ch08', anchor: 'a2' },
    prerequisiteIds: ['word-order', 'verb-conjugation'],
    whatIsIt:
      'Many German verbs add a short prefix to a base verb to create a new meaning (e.g., stehen = stand → aufstehen = get up; verstehen = understand). Some prefixes detach in main clauses (separable), while others stay glued on (inseparable).',
    whyDoesItExist:
      'Prefixes expand a core set of verbs into hundreds of precise everyday actions.',
    howItWorks:
      'Separable prefixes (an-, auf-, aus-, ein-, mit-, nach-, vor-, zu-, zurück-) are STRESSED when spoken and jump to the END of a main clause ("Ich stehe um 7 Uhr auf"). Inseparable prefixes (be-, emp-, ent-, er-, ge-, miss-, ver-, zer-) are UNSTRESSED and never separate ("Ich verstehe dich").',
    rulesVsExceptions: {
      generalRule: 'If the prefix is stressed, it separates in main clauses; if the base verb is stressed, it stays attached.',
      commonPattern: 'In present perfect, separable verbs put ge- BETWEEN prefix and stem (aufgestanden), while inseparable verbs take NO ge- (verstanden).',
      exceptions: 'A few dual prefixes (durch-, über-, um-, unter-, wieder-) can be either separable (concrete/literal meaning, stressed) or inseparable (abstract meaning, unstressed).',
    },
    examples: [
      { german: 'Der Zug kommt um 10 Uhr an.', english: 'The train arrives at 10 o\'clock.', note: 'ankommen splits: kommt in pos. 2, an at the end.' },
      { german: 'Ich bezahle die Rechnung.', english: 'I am paying the bill.', note: 'be- is inseparable, so bezahlen never splits.' },
    ],
    howToRecognise: 'If you see a stray preposition-like word (an, auf, aus, ein, mit, vor, zu) sitting alone at the very end of a sentence, pair it with the verb in position 2!',
    howToUse: 'Always check the end of a German sentence before translating the verb in position 2.',
    mistakesToAvoid: 'Leaving a separable prefix attached in present tense ("Ich anrufe dich" — wrong; say "Ich rufe dich an").',
    quickCheck: {
      prompt: 'Put "Ich / fernsehen / heute Abend" (fernsehen = separable) into a present-tense sentence.',
      answer: 'Ich sehe heute Abend fern.',
      explanation: 'sehe (conjugated) stays in position 2 and the stressed prefix fern moves to the end.',
    },
  },
  {
    id: 'word-order',
    title: 'Word Order (V2, Time-Manner-Place, Subordinate Clauses)',
    plainEnglishTerm: 'Why German verbs sit in position 2 — or at the very end',
    sourceRef: { label: 'Book III, Ch. 1', chapterId: '20_9781118491409-bk03ch01', anchor: 'a15' },
    whatIsIt:
      'German word order is governed by where the conjugated verb stands rather than keeping Subject-Verb-Object locked together like English.',
    whyDoesItExist:
      'Holding the verb in fixed anchor slots (position 2 in statements, end in subordinate clauses) lets speakers start sentences with time or place for emphasis.',
    howItWorks:
      '1) Main statements follow the V2 rule: the conjugated verb is ALWAYS the 2nd grammatical element (even if element 1 is a time phrase like "Heute": "Heute lerne ich Deutsch"). 2) Adverbs generally follow Time → Manner → Place. 3) After subordinating conjunctions (weil, dass, wenn, obwohl), the conjugated verb moves to the END of the clause.',
    rulesVsExceptions: {
      generalRule: 'In main statements, conjugated verb = position 2; any second verb piece (infinitive, participle, separable prefix) = end of clause.',
      commonPattern: 'When a subordinate clause comes first ("Wenn es regnet, ..."), the whole clause counts as position 1, so the main clause starts immediately with its verb ("..., bleibe ich zu Hause").',
      exceptions: 'Coordinating conjunctions (und, aber, oder, denn, sondern) occupy "position 0" and do NOT push the verb to the end.',
    },
    examples: [
      { german: 'Heute gehe ich ins Kino.', english: 'Today I am going to the cinema.', note: 'Heute = pos. 1, gehe = pos. 2, subject ich = pos. 3.' },
      { german: 'Ich bleibe hier, weil es regnet.', english: 'I\'m staying here because it is raining.', note: 'weil pushes regnet to the end of the subordinate clause.' },
    ],
    howToRecognise: 'Count grammatical chunks (not individual words) up to the conjugated verb in main clauses; look for comma + weil/dass/wenn for verb-final clauses.',
    howToUse: 'If you put anything other than the subject in position 1, immediately follow it with the conjugated verb, then the subject.',
    mistakesToAvoid: 'Writing "Heute ich gehe..." (verb in position 3 — English order) instead of "Heute gehe ich...".',
    quickCheck: {
      prompt: 'Reorder "Morgen / wir / fahren / nach Berlin" starting with "Morgen".',
      answer: 'Morgen fahren wir nach Berlin.',
      explanation: 'Morgen takes position 1, so the conjugated verb fahren must take position 2 before wir.',
    },
  },
  {
    id: 'questions',
    title: 'Asking and Answering Questions',
    plainEnglishTerm: 'Yes/No inversion and W-questions',
    sourceRef: { label: 'Book III, Ch. 4', chapterId: '23_9781118491409-bk03ch04', anchor: 'a2' },
    prerequisiteIds: ['word-order'],
    whatIsIt:
      'German forms two main question types: yes/no questions and information ("W-") questions (wer, was, wie, wo, wann, warum).',
    whyDoesItExist:
      'German needs no extra helper word like English "do / does / did" to ask a question.',
    howItWorks:
      '1) Yes/No questions place the conjugated verb in position 1 ("Sprechen Sie Deutsch?"). 2) W-questions place the question word in position 1 and the conjugated verb in position 2 ("Wo wohnen Sie?"). 3) Indirect questions ("Ich weiß nicht, wo er wohnt") act as subordinate clauses and push the verb to the end.',
    rulesVsExceptions: {
      generalRule: 'Verb-first = yes/no question; W-word + verb = information question.',
      commonPattern: 'To contradict a negative question ("Kommst du nicht?"), answer "Doch!" instead of "Ja!".',
      exceptions: 'Tag questions like "... , oder?" or "... , nicht?" keep normal statement order.',
    },
    examples: [
      { german: 'Haben Sie Zeit?', english: 'Do you have time?', note: 'Verb Haben in position 1 — no "do" helper.' },
      { german: 'Woher kommen Sie?', english: 'Where do you come from?', note: 'Woher (pos. 1) + kommen (pos. 2) + Sie.' },
    ],
    howToRecognise: 'Sentence ends with "?" and starts either with a verb or a W-word (wer/was/wie/wo/wann/warum).',
    howToUse: 'To turn any statement into a yes/no question, simply swap the subject and conjugated verb.',
    mistakesToAvoid: 'Trying to translate English "Do you speak..." using "tun" ("Tun Sie sprechen?"). Just say "Sprechen Sie?".',
    quickCheck: {
      prompt: 'How do you ask "Is this seat free?" (Dieser Platz ist frei)?',
      answer: 'Ist dieser Platz frei?',
      explanation: 'Move the conjugated verb ist to position 1.',
    },
  },
  {
    id: 'negation',
    title: 'Negation: Nicht vs. Kein',
    plainEnglishTerm: 'Saying "not" vs. "no / not any"',
    sourceRef: { label: 'Book III, Ch. 4', chapterId: '23_9781118491409-bk03ch04', anchor: 'a11' },
    prerequisiteIds: ['articles-and-gender'],
    whatIsIt:
      'German uses two distinct words for negation: kein (for nouns with "a/an" or no article) and nicht (for verbs, adjectives, adverbs, and nouns with "the" or possessives).',
    whyDoesItExist:
      'kein functions as a negative article ("no / not a / not any") that carries the noun\'s gender and case endings.',
    howItWorks:
      'Use kein- (declined like ein, plus plural keine) directly before an indefinite noun ("Ich habe keine Zeit"). Use nicht to negate verbs/adjectives/possessed nouns — usually after the verb/objects, but BEFORE adjectives, adverbs, prepositional phrases, and sentence-end verb parts.',
    rulesVsExceptions: {
      generalRule: 'Negating a noun without "the/my" → kein; negating anything else → nicht.',
      commonPattern: 'nicht precedes the specific element it negates ("Das ist nicht gut", "Er wohnt nicht in Berlin") or goes to the end before any infinitive/participle/prefix.',
      exceptions: 'With professions or nationalities without an article ("Ich bin Student"), negate with nicht ("Ich bin nicht Student" or "kein Student" depending on emphasis).',
    },
    examples: [
      { german: 'Ich habe keinen Hunger.', english: 'I am not hungry / I have no hunger.', note: 'der Hunger takes masculine accusative keinen.' },
      { german: 'Das stimmt nicht.', english: 'That is not true / right.', note: 'Negates the verb stimmt.' },
    ],
    howToRecognise: 'Look for kein/keine/keinen/keinem/keiner before nouns, and nicht before adjectives/prepositions or near the end.',
    howToUse: 'Ask: "Am I negating a noun that would take a/an or no article?" If yes, use kein-; otherwise use nicht.',
    mistakesToAvoid: 'Saying "Ich habe nicht ein Auto" — always combine "nicht + ein" into "kein" ("Ich habe kein Auto").',
    quickCheck: {
      prompt: 'Choose nicht or kein: "Ich trinke ___ Kaffee."',
      answer: 'keinen ("Ich trinke keinen Kaffee.")',
      explanation: 'Kaffee is an indefinite masculine direct object, so "not any" = keinen.',
    },
  },
  {
    id: 'prepositions',
    title: 'Prepositions & Case Government',
    plainEnglishTerm: 'Small position/relationship words that control noun cases',
    sourceRef: { label: 'Book IV, Ch. 2', chapterId: '30_9781118491409-bk04ch02', anchor: 'a2' },
    prerequisiteIds: ['accusative', 'dative', 'genitive'],
    whatIsIt:
      'Prepositions (in, on, with, for, from, to...) link nouns to the rest of the sentence. In German, every preposition forces the noun/pronoun after it into a specific case.',
    whyDoesItExist:
      'Case endings let the same two-way preposition (like "in") mean either "into" (motion) or "inside" (location).',
    howItWorks:
      '1) Always Accusative: durch, für, gegen, ohne, um. 2) Always Dative: aus, außer, bei, mit, nach, seit, von, zu. 3) Two-Way (an, auf, hinter, in, neben, über, unter, vor, zwischen): Accusative for motion/direction ("Wohin?"), Dative for static location ("Wo?"). 4) Genitive: wegen, während, trotz, (an)statt.',
    rulesVsExceptions: {
      generalRule: 'Memorize each preposition together with the case it governs.',
      commonPattern: 'Common contractions merge preposition + article: im (in dem), ins (in das), am (an dem), zum (zu dem), zur (zu der), vom (von dem), beim (bei dem).',
      exceptions: 'zu ("to") is used for people/stores/specific buildings (zum Arzt, zur Bank), while nach ("to") is used for cities/countries without articles and "nach Hause" (homeward).',
    },
    examples: [
      { german: 'Ich gehe in die Schule. / Ich bin in der Schule.', english: 'I go into school (acc.) / I am in school (dat.).', note: 'Same preposition "in": motion (die) vs. static location (der).' },
      { german: 'Das Geschenk ist für meinen Vater.', english: 'The gift is for my father.', note: 'für always triggers accusative (meinen).' },
    ],
    howToRecognise: 'Whenever you see a preposition, check the group it belongs to before choosing the article after it.',
    howToUse: 'For two-way prepositions, ask "Where to? (Wohin? → Accusative)" vs. "Where at? (Wo? → Dative)".',
    mistakesToAvoid: 'Using accusative after "mit" ("mit meinen Freund" — wrong; mit is ALWAYS dative → "mit meinem Freund").',
    quickCheck: {
      prompt: 'Which case follows "mit", "bei", "von", and "zu"?',
      answer: 'The dative case.',
      explanation: 'aus, außer, bei, mit, nach, seit, von, zu always govern the dative.',
    },
  },
  {
    id: 'reflexive-verbs',
    title: 'Reflexive Verbs',
    plainEnglishTerm: 'Actions the subject does to itself (mich, dich, sich)',
    sourceRef: { label: 'Book IV, Ch. 3', chapterId: '31_9781118491409-bk04ch03', anchor: 'a3' },
    prerequisiteIds: ['personal-pronouns', 'accusative', 'dative'],
    whatIsIt:
      'A reflexive verb pairs with a reflexive pronoun referring back to the subject ("I wash myself", "I am looking forward to..."). Many German verbs are reflexive even when English is not (sich freuen, sich interessieren, sich fühlen).',
    whyDoesItExist:
      'German marks self-directed or internal emotional/bodily actions explicitly with a reflexive pronoun.',
    howItWorks:
      'Use mich/mir (ich), dich/dir (du), uns (wir), euch (ihr), and sich (er/sie/es/sie/Sie). Accusative is default; switch to dative (mir/dir) ONLY if the sentence also has another direct object ("Ich wasche mir die Hände").',
    rulesVsExceptions: {
      generalRule: 'Reflexive pronouns match the subject and normally sit right after the conjugated verb.',
      commonPattern: 'sich is used for ALL 3rd-person singular, 3rd-person plural, and formal Sie.',
      exceptions: 'Watch verbs whose meaning changes when reflexive: erinnern ("remind") vs. sich erinnern an ("remember").',
    },
    examples: [
      { german: 'Ich freue mich auf das Wochenende.', english: 'I am looking forward to the weekend.', note: 'sich freuen auf is always reflexive in German.' },
      { german: 'Ich putze mir die Zähne.', english: 'I brush my teeth.', note: 'die Zähne is direct object, so reflexive is dative mir.' },
    ],
    howToRecognise: 'Dictionary entries show "sich" before the infinitive (e.g., sich anziehen).',
    howToUse: 'Conjugate the verb normally and add the matching reflexive pronoun (mich/dich/sich/uns/euch).',
    mistakesToAvoid: 'Dropping "sich/mich" on verbs like freuen or interessieren, or using "ihm/ihn" instead of "sich" for 3rd person.',
    quickCheck: {
      prompt: 'What is the reflexive pronoun for "er" and "Sie" (formal)?',
      answer: 'sich (for both).',
      explanation: 'All 3rd-person and formal Sie forms use sich.',
    },
  },
  {
    id: 'present-perfect',
    title: 'Present Perfect Tense (Perfekt — Conversational Past)',
    plainEnglishTerm: 'How Germans talk about the past in conversation',
    sourceRef: { label: 'Book IV, Ch. 4', chapterId: '32_9781118491409-bk04ch04', anchor: 'a2' },
    prerequisiteIds: ['verb-conjugation', 'word-order'],
    whatIsIt:
      'The present perfect (Perfekt) is the standard past tense used in everyday spoken German ("I watched", "I have seen", "I went").',
    whyDoesItExist:
      'In speech, German splits the past tense into a simple present-tense helper (haben/sein) in position 2 and a past participle at the end.',
    howItWorks:
      'Conjugate haben or sein in position 2 + place the past participle at the end. Weak verbs form ge- + stem + -t (gekauft); strong verbs usually form ge- + stem + -en (gesehen, getrunken).',
    rulesVsExceptions: {
      generalRule: 'Most verbs use haben; verbs of motion/change of state with no direct object (gehen, fahren, kommen, fliegen, bleiben, sein, werden) use sein.',
      commonPattern: 'Separable verbs put ge- in the middle (eingekauft); verbs ending in -ieren (telefoniert) and inseparable-prefix verbs (bezahlt, verstanden) take NO ge-.',
      exceptions: 'Strong past participles often change their stem vowel (trinken → getrunken, schreiben → geschrieben) and must be learned from Appendix A / Table A-2.',
    },
    examples: [
      { german: 'Ich habe gestern einen Film gesehen.', english: 'I watched / saw a movie yesterday.', note: 'habe (pos. 2) + gesehen (end).' },
      { german: 'Wir sind nach Berlin gefahren.', english: 'We drove / went to Berlin.', note: 'fahren expresses motion to a destination, so it uses sein.' },
    ],
    howToRecognise: 'Look for conjugated haben or sein in position 2 paired with a participle (often starting with ge-) at the end.',
    howToUse: 'Ask: "Does this verb express movement from A to B or a change of state?" If yes → sein; otherwise → haben.',
    mistakesToAvoid: 'Using haben with gehen/kommen/fahren ("Ich habe gegangen" — wrong; say "Ich bin gegangen"), or adding ge- to verbs ending in -ieren.',
    quickCheck: {
      prompt: 'Why is there no "ge-" in "Ich habe das Hotel bezahlt"?',
      answer: 'Because be- is an inseparable prefix, and inseparable-prefix verbs never take ge-.',
      explanation: 'be-, emp-, ent-, er-, ge-, miss-, ver-, zer- verbs omit ge- in the past participle.',
    },
  },
  {
    id: 'simple-past',
    title: 'Simple Past Tense (Präteritum — Narrative Past)',
    plainEnglishTerm: 'Written / storytelling past — plus everyday war, hatte, and modals',
    sourceRef: { label: 'Book IV, Ch. 5', chapterId: '33_9781118491409-bk04ch05', anchor: 'a2' },
    prerequisiteIds: ['present-perfect'],
    whatIsIt:
      'The simple past (Präteritum) is a single-word past tense ("was, had, went, saw") used primarily in books, news reports, and formal writing.',
    whyDoesItExist:
      'Even in everyday speech, Germans prefer the simple past for sein (war), haben (hatte), and modal verbs (konnte, musste, wollte) because one word is shorter than "bin gewesen".',
    howItWorks:
      'Regular weak verbs add -te/-test/-te/-ten/-tet/-ten to the stem (wohnte). Strong verbs change their stem vowel and use no -te, with zero ending on ich & er/sie/es (kam, kamst, kam, kamen).',
    rulesVsExceptions: {
      generalRule: '1st-person singular (ich) and 3rd-person singular (er/sie/es) are ALWAYS identical in the simple past.',
      commonPattern: 'Use Perfekt for most verbs in conversation, but use war, hatte, and modal simple-past forms (konnte, musste, durfte, sollte, wollte) in both speech and writing.',
      exceptions: 'Irregular weak verbs ("mixed verbs") change their stem AND add -te (denken → dachte, bringen → brachte, wissen → wusste).',
    },
    examples: [
      { german: 'Es war nett, Sie kennenzulernen.', english: 'It was nice to meet you.', note: 'war is the everyday simple past of sein.' },
      { german: 'Ich musste lange arbeiten.', english: 'I had to work for a long time.', note: 'Modal simple past (no umlaut in musste).' },
    ],
    howToRecognise: 'Look for -te endings (wohnte, machte) or vowel-changed one-word verbs with ich/er matching (war, kam, ging, sah).',
    howToUse: 'Start using war, hatte, and konnte/musste/wollte immediately in speech; recognize other Präteritum verbs when reading.',
    mistakesToAvoid: 'Keeping umlauts on modal simple past (write konnte, musste, durfte — NOT könnte, müsste, dürfte, which are subjunctive!).',
    quickCheck: {
      prompt: 'Which past tense do Germans normally say for "I was at home"?',
      answer: 'Ich war zu Hause. (Simple past war)',
      explanation: 'sein, haben, and modal verbs strongly prefer simple past even in casual speech.',
    },
  },
  {
    id: 'future-tense',
    title: 'Future Tense (Futur I with werden)',
    plainEnglishTerm: 'Expressing future plans or probability ("will")',
    sourceRef: { label: 'Book IV, Ch. 6', chapterId: '34_9781118491409-bk04ch06', anchor: 'a5' },
    prerequisiteIds: ['present-tense', 'word-order'],
    whatIsIt:
      'The formal future tense combines conjugated werden ("will") in position 2 with an infinitive verb at the end.',
    whyDoesItExist:
      'While everyday German often uses present tense + time word for scheduled plans, werden + infinitive emphasizes firm intentions, promises, or assumptions ("He is probably at home").',
    howItWorks:
      'Conjugate werden (werde, wirst, wird, werden, werdet, werden) in position 2 and put the main verb infinitive at the end.',
    rulesVsExceptions: {
      generalRule: 'werden (pos. 2) + infinitive (end) forms Futur I.',
      commonPattern: 'If a future time word (morgen, bald, nächstes Jahr) is already present, ordinary present tense is more natural in speech.',
      exceptions: 'Remember werden alone without another verb means "to become" ("Es wird kalt" = It is getting cold); werden + past participle is PASSIVE voice, not future!',
    },
    examples: [
      { german: 'Ich werde dir morgen helfen.', english: 'I will help you tomorrow.', note: 'werde (pos. 2) + helfen (end) emphasizes intention/promise.' },
      { german: 'Er wird wohl müde sein.', english: 'He is probably tired.', note: 'werden + wohl expresses probability about the present.' },
    ],
    howToRecognise: 'Conjugated werden in position 2 + an -en infinitive at the very end.',
    howToUse: 'Use present tense + time word for everyday plans; use werden + infinitive when there is no time marker or to stress a promise/guess.',
    mistakesToAvoid: 'Using "wollen" to mean English "will" — wollen means "want to", whereas future "will" is werden.',
    quickCheck: {
      prompt: 'What does "will" mean in "Ich will nach Berlin fahren"?',
      answer: '"want to" ("I want to go to Berlin"), NOT future "will".',
      explanation: 'will is a false friend from wollen; future "will" uses werde/wirst/wird.',
    },
  },
  {
    id: 'subjunctive',
    title: 'Subjunctive Mood (Konjunktiv II & I)',
    plainEnglishTerm: 'Polite requests, wishes, hypotheticals ("would / could") & reported speech',
    sourceRef: { label: 'Book IV, Ch. 7', chapterId: '35_9781118491409-bk04ch07', anchor: 'a2' },
    prerequisiteIds: ['simple-past', 'modal-verbs'],
    whatIsIt:
      'A grammatical mood shows the speaker\'s attitude toward reality. Subjunctive II (Konjunktiv II) expresses polite requests, wishes, and hypothetical "if... would..." situations. Subjunctive I is used mainly in journalism to report indirect quotes neutrally.',
    whyDoesItExist:
      'It softens requests ("Could you help me?" instead of blunt "Help me!") and separates imaginary scenarios from facts.',
    howItWorks:
      'For most verbs, use würde (would) in position 2 + main infinitive at the end ("Ich würde gern bleiben"). For sein, haben, and modals, use their compact one-word forms directly: wäre (would be), hätte (would have), könnte (could), möchte (would like).',
    rulesVsExceptions: {
      generalRule: 'Polite/hypothetical = würde + infinitive, or direct wäre/hätte/könnte.',
      commonPattern: 'Konjunktiv II of strong verbs/modals is built from the simple past stem + umlaut (war → wäre, hatte → hätte, konnte → könnte).',
      exceptions: 'Do NOT use "würde sein" or "würde haben" — Germans say "Ich wäre" and "Ich hätte" directly.',
    },
    examples: [
      { german: 'Könnten Sie mir bitte helfen?', english: 'Could you please help me?', note: 'Polite request using Subjunctive II of können.' },
      { german: 'Wenn ich Zeit hätte, würde ich mitkommen.', english: 'If I had time, I would come along.', note: 'Hypothetical condition (hätte ... würde).' },
    ],
    howToRecognise: 'Look for würde/würden + infinitive, or umlauted past-like forms (wäre, hätte, könnte, müsste, dürfte).',
    howToUse: 'Use möchte for ordering ("Ich möchte einen Kaffee"), könnte for polite requests, and würde + infinitive for "would ...".',
    mistakesToAvoid: 'Saying "Wenn ich Zeit habe, würde ich..." — keep both halves hypothetical ("Wenn ich Zeit hätte, würde ich...").',
    quickCheck: {
      prompt: 'How do you say "I would have time" naturally in German?',
      answer: 'Ich hätte Zeit.',
      explanation: 'Always use hätte directly instead of "würde ... haben".',
    },
  },
];
