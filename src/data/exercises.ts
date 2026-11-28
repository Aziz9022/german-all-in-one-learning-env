import type { ExerciseItem } from '../types/book';

/**
 * Pedagogically targeted exercises aligned directly to textbook chapters and sections.
 * Every item includes full 5-part mistake feedback (correct answer, why wrong,
 * grammar rule, how to recognize next time, and an extra example).
 */
export const EXERCISES: ExerciseItem[] = [
  // Book I, Chapter 1 — Warming Up to German Basics
  {
    id: 'ex-bk01ch01-1',
    chapterId: '05_9781118491409-bk01ch01',
    sectionAnchor: 'a5',
    format: 'multiple_choice',
    prompt: 'You see the German word "bekommen" in a restaurant. What does it actually mean?',
    germanContext: 'Sie bekommen sofort die Speisekarte.',
    options: ['to get / receive', 'to become', 'to welcome', 'to come back'],
    acceptedAnswers: ['to get / receive'],
    displayAnswer: 'to get / receive',
    mistakeGuide: {
      whyIncorrect: '"bekommen" is one of the most common German false friends — it looks like English "become" but means "to get / receive".',
      wrongChoiceReasons: {
        'to become': 'The German verb for "to become" is werden, NOT bekommen.',
        'to welcome': '"Welcome" is willkommen / begrüßen.',
        'to come back': '"To come back" is zurückkommen.',
      },
      grammarRule: 'False friends share spelling or sound with English words but have shifted meanings.',
      howToIdentify: 'Pair bekommen with "receive / obtain" in context ("Ich bekomme einen Kaffee" = I\'m getting a coffee).',
      extraExample: { german: 'Ich bekomme morgen einen Brief.', english: 'I am getting a letter tomorrow.' },
    },
  },
  {
    id: 'ex-bk01ch01-2',
    chapterId: '05_9781118491409-bk01ch01',
    sectionAnchor: 'a5',
    format: 'word_match',
    prompt: 'Match each German false friend to its true English meaning:',
    matchPairs: [
      { german: 'das Gift', english: 'poison' },
      { german: 'das Handy', english: 'cellphone' },
      { german: 'der Chef', english: 'boss / supervisor' },
      { german: 'fast', english: 'almost' },
    ],
    acceptedAnswers: ['matched'],
    displayAnswer: 'das Gift = poison; das Handy = cellphone; der Chef = boss; fast = almost',
    mistakeGuide: {
      whyIncorrect: 'Each of these words resembles an English word with a completely different meaning.',
      grammarRule: 'Never assume a cognate has the same meaning without checking context.',
      howToIdentify: 'Remember: das Geschenk = present/gift; schnell = fast/quick; der Koch = cook.',
      extraExample: { german: 'Mein Chef hat fast immer sein Handy dabei.', english: 'My boss almost always has his cellphone with him.' },
    },
  },
  {
    id: 'ex-bk01ch01-3',
    chapterId: '05_9781118491409-bk01ch01',
    sectionAnchor: 'a14',
    format: 'multiple_choice',
    prompt: 'Why is "Fuß" (foot) spelled with "ß", while "Fass" (barrel) is spelled with "ss"?',
    options: [
      'ß follows a long vowel or diphthong; ss follows a short vowel',
      'ß is only used for masculine nouns',
      'ss is only used in Austria and Switzerland',
      'ß is silent at the end of a word',
    ],
    acceptedAnswers: ['ß follows a long vowel or diphthong; ss follows a short vowel'],
    displayAnswer: 'ß follows a long vowel or diphthong; ss follows a short vowel',
    mistakeGuide: {
      whyIncorrect: 'German spelling of ß vs. ss depends on the length of the vowel right before it (not gender or silence).',
      grammarRule: 'Long vowel or diphthong + s-sound → ß (Fuß, Straße); short vowel + s-sound → ss (Fass, muss).',
      howToIdentify: 'Listen to the vowel: long "oo" in Fuß takes ß; clipped short "a" in Fass takes ss.',
      extraExample: { german: 'Die Straße ist groß.', english: 'The street is big.' },
    },
  },

  // Book I, Chapter 2 — Numbers, Times, Dates
  {
    id: 'ex-bk01ch02-1',
    chapterId: '06_9781118491409-bk01ch02',
    sectionAnchor: 'a6',
    format: 'multiple_choice',
    prompt: 'In German time-telling, what time is "halb neun"?',
    options: ['8:30', '9:30', '9:15', '8:45'],
    acceptedAnswers: ['8:30'],
    displayAnswer: '8:30',
    mistakeGuide: {
      whyIncorrect: 'Unlike English "half past nine", German counts halfway TOWARD the upcoming hour ("halfway to nine" = 8:30).',
      wrongChoiceReasons: {
        '9:30': '9:30 is "halb zehn" (halfway to ten), not "halb neun".',
      },
      grammarRule: 'halb + [hour N] always means 30 minutes BEFORE hour N (N - 1:30).',
      howToIdentify: 'Think "halfway to [next hour]": halb neun = halfway to 9:00 = 8:30.',
      extraExample: { german: 'Der Zug fährt um halb drei ab.', english: 'The train departs at 2:30.' },
    },
  },
  {
    id: 'ex-bk01ch02-2',
    chapterId: '06_9781118491409-bk01ch02',
    sectionAnchor: 'a12',
    format: 'fill_blank',
    prompt: 'Write the German expression for "at 8 o\'clock" (missing preposition): ___ 8 Uhr.',
    acceptedAnswers: ['um'],
    displayAnswer: 'um',
    mistakeGuide: {
      whyIncorrect: 'Clock times in German always use the preposition "um", not "an" or "in".',
      grammarRule: 'Use "um" for exact clock times, "am" for days/parts of days, and "im" for months/seasons.',
      howToIdentify: 'Whenever you see "Uhr" (o\'clock), the preposition before it is "um".',
      extraExample: { german: 'Das Meeting beginnt um neun Uhr.', english: 'The meeting begins at nine o\'clock.' },
    },
  },

  // Book I, Chapter 3 — Meeting and Greeting: Guten Tag!
  {
    id: 'ex-bk01ch03-1',
    chapterId: '07_9781118491409-bk01ch03',
    sectionAnchor: 'a2',
    grammarTopicId: 'personal-pronouns',
    format: 'multiple_choice',
    prompt: 'You meet a hotel receptionist or new coworker for the first time. How do you ask "How are you?"',
    options: ['Wie geht es Ihnen?', 'Wie geht es dir?', 'Wie geht es euch?', 'Wie heißt du?'],
    acceptedAnswers: ['Wie geht es Ihnen?'],
    displayAnswer: 'Wie geht es Ihnen?',
    mistakeGuide: {
      whyIncorrect: 'With strangers, officials, or adults you do not know well, German requires the formal "Sie" (dative: Ihnen).',
      wrongChoiceReasons: {
        'Wie geht es dir?': 'dir is informal singular (for friends, family, or children).',
        'Wie geht es euch?': 'euch is informal plural (two or more friends).',
        'Wie heißt du?': 'This asks "What is your name?" informally.',
      },
      grammarRule: 'Formal "you" is Sie (nominative) and Ihnen (dative, used in "Wie geht es Ihnen?").',
      howToIdentify: 'Capitalized Ihnen = formal polite dative.',
      extraExample: { german: 'Guten Tag, Frau Berger! Wie geht es Ihnen?', english: 'Hello, Ms. Berger! How are you?' },
    },
  },
  {
    id: 'ex-bk01ch03-2',
    chapterId: '07_9781118491409-bk01ch03',
    sectionAnchor: 'a10',
    format: 'listening_tts',
    prompt: 'Listen to the German sentence and choose what the speaker is saying:',
    ttsText: 'Guten Tag. Ist dieser Platz noch frei?',
    options: [
      'Hello. Is this seat still free?',
      'Good evening. May I introduce my wife?',
      'Goodbye. Have a nice vacation!',
      'Hello. What is your name?',
    ],
    acceptedAnswers: ['Hello. Is this seat still free?'],
    displayAnswer: 'Hello. Is this seat still free?',
    mistakeGuide: {
      whyIncorrect: 'Listen for the key words "Platz" (seat/place), "noch" (still), and "frei" (free/available).',
      grammarRule: 'Yes/No questions invert the verb ("Ist") to the very first position.',
      howToIdentify: 'In Book I Ch. 3, "Ist dieser Platz noch frei?" is the polite way to ask for an empty seat.',
      extraExample: { german: 'Ja, nehmen Sie doch bitte Platz.', english: 'Yes, please take a seat.' },
    },
  },
  {
    id: 'ex-bk01ch03-3',
    chapterId: '07_9781118491409-bk01ch03',
    sectionAnchor: 'a10',
    grammarTopicId: 'word-order',
    format: 'sentence_order',
    prompt: 'Arrange the words to say "My name is Max Hauser":',
    scrambledTokens: ['Max Hauser', 'ist', 'Name', 'Mein'],
    acceptedAnswers: ['Mein Name ist Max Hauser'],
    displayAnswer: 'Mein Name ist Max Hauser',
    mistakeGuide: {
      whyIncorrect: 'In a standard German statement, the subject ("Mein Name") sits in position 1 and the conjugated verb ("ist") sits in position 2.',
      grammarRule: 'V2 word order: Subject (pos. 1) + conjugated verb ist (pos. 2) + predicate name.',
      howToIdentify: 'Pair the possessive "Mein" directly before the noun "Name", followed by "ist".',
      extraExample: { german: 'Ich heiße Karin Berger.', english: 'My name is Karin Berger.' },
    },
  },

  // Book I, Chapter 4 — Home, Family, Daily Life
  {
    id: 'ex-bk01ch04-1',
    chapterId: '08_9781118491409-bk01ch04',
    sectionAnchor: 'a3',
    grammarTopicId: 'articles-and-gender',
    format: 'article_id',
    prompt: 'Choose the correct definite article for "Haus" (house):',
    options: ['der', 'die', 'das'],
    acceptedAnswers: ['das'],
    displayAnswer: 'das',
    mistakeGuide: {
      whyIncorrect: '"Haus" is a neuter noun in German, so it takes the neuter definite article "das".',
      grammarRule: 'Every German noun has one fixed grammatical gender (der = masc., die = fem., das = neuter).',
      howToIdentify: 'Recall the chapter heading: "Mein Haus" / "das Haus" (plural: die Häuser).',
      extraExample: { german: 'Das Haus hat einen großen Garten.', english: 'The house has a big garden.' },
    },
  },

  // Book I, Chapter 7 — Dining Out
  {
    id: 'ex-bk01ch07-1',
    chapterId: '11_9781118491409-bk01ch07',
    sectionAnchor: 'a15',
    grammarTopicId: 'subjunctive',
    format: 'fill_blank',
    prompt: 'Complete the polite order: "Ich ___ gern eine Suppe." (I would like a soup.)',
    acceptedAnswers: ['möchte', 'moechte'],
    displayAnswer: 'möchte',
    mistakeGuide: {
      whyIncorrect: 'In German restaurants, polite ordering uses "Ich möchte..." (would like), whereas "Ich will..." sounds demanding.',
      grammarRule: 'möchte (from mögen) is the polite Subjunctive II form used in position 2.',
      howToIdentify: 'Look for "gern" (gladly) with "möchte" for polite requests.',
      extraExample: { german: 'Ich möchte bitte ein Glas Wasser.', english: 'I would like a glass of water, please.' },
    },
  },

  // Book III, Chapter 1 — Laying Out the Basics to Build Sentences
  {
    id: 'ex-bk03ch01-1',
    chapterId: '20_9781118491409-bk03ch01',
    sectionAnchor: 'a17',
    grammarTopicId: 'word-order',
    format: 'sentence_order',
    prompt: 'Build a valid sentence starting with "Heute" ("Today I am learning German"):',
    scrambledTokens: ['Deutsch', 'ich', 'lerne', 'Heute'],
    acceptedAnswers: ['Heute lerne ich Deutsch'],
    displayAnswer: 'Heute lerne ich Deutsch',
    mistakeGuide: {
      whyIncorrect: 'Because "Heute" takes position 1, the conjugated verb "lerne" MUST stay in position 2, pushing the subject "ich" to position 3.',
      grammarRule: 'V2 Rule: In main declarative sentences, the conjugated verb is ALWAYS the 2nd element — never 3rd.',
      howToIdentify: 'Never write "Heute ich lerne..." (English order); always swap subject and verb after an introductory time/place word.',
      extraExample: { german: 'Morgen fahre ich nach Berlin.', english: 'Tomorrow I am driving to Berlin.' },
    },
  },
  {
    id: 'ex-bk03ch01-2',
    chapterId: '20_9781118491409-bk03ch01',
    sectionAnchor: 'a18',
    grammarTopicId: 'word-order',
    format: 'error_correction',
    prompt: 'Spot and fix the word-order error: "Ich bleibe zu Hause, weil ich bin müde."',
    options: [
      'Ich bleibe zu Hause, weil ich müde bin.',
      'Ich bleibe zu Hause, weil bin ich müde.',
      'Ich zu Hause bleibe, weil ich bin müde.',
      'The original sentence is already correct.',
    ],
    acceptedAnswers: ['Ich bleibe zu Hause, weil ich müde bin.'],
    displayAnswer: 'Ich bleibe zu Hause, weil ich müde bin.',
    mistakeGuide: {
      whyIncorrect: '"weil" (because) is a subordinating conjunction, which kicks the conjugated verb ("bin") to the very end of its clause.',
      grammarRule: 'Subordinate clause rule: subordinating conjunction (weil, dass, wenn, obwohl) + subject + ... + conjugated verb at the END.',
      howToIdentify: 'Whenever a clause begins with weil/dass/wenn/ob, verify the conjugated verb is the last word before the period.',
      extraExample: { german: 'Er lernt Deutsch, weil er in München arbeitet.', english: 'He is learning German because he works in Munich.' },
    },
  },

  // Book III, Chapter 2 — Sorting Out Word Gender and Case
  {
    id: 'ex-bk03ch02-1',
    chapterId: '21_9781118491409-bk03ch02',
    sectionAnchor: 'a12',
    grammarTopicId: 'accusative',
    format: 'article_id',
    prompt: 'Choose the right form for the masculine noun "der Kaffee": "Ich trinke ___ Kaffee."',
    options: ['ein', 'eine', 'einen', 'einem'],
    acceptedAnswers: ['einen'],
    displayAnswer: 'einen',
    mistakeGuide: {
      whyIncorrect: '"Kaffee" is the direct object of "trinke" (accusative case), and masculine singular changes from "ein" to "einen".',
      wrongChoiceReasons: {
        ein: 'ein is nominative (for the subject) or neuter, not masculine accusative.',
        eine: 'eine is feminine or plural, whereas der Kaffee is masculine.',
        einem: 'einem is dative ("to/for a"), not the direct object after trinken.',
      },
      grammarRule: 'Accusative case changes ONLY masculine singular: der → den, ein → einen, mein → meinen.',
      howToIdentify: 'Ask "What am I drinking?" → direct object = accusative. Masculine accusative always ends in -en.',
      extraExample: { german: 'Wir kaufen einen Tisch.', english: 'We are buying a table (der Tisch).' },
    },
  },
  {
    id: 'ex-bk03ch02-2',
    chapterId: '21_9781118491409-bk03ch02',
    sectionAnchor: 'a19',
    grammarTopicId: 'dative',
    format: 'multiple_choice',
    prompt: 'Complete the sentence with the dative verb "helfen": "Ich helfe ___ Mann." (der Mann)',
    options: ['dem', 'den', 'der', 'des'],
    acceptedAnswers: ['dem'],
    displayAnswer: 'dem',
    mistakeGuide: {
      whyIncorrect: '"helfen" is a dative verb — it always puts the person being helped into the dative case (masculine der → dem).',
      wrongChoiceReasons: {
        den: 'den is masculine accusative (or plural dative), not singular masculine dative.',
        der: 'der is masculine nominative or feminine dative.',
        des: 'des is genitive ("of the").',
      },
      grammarRule: 'Dative singular definite articles: dem (masculine & neuter), der (feminine).',
      howToIdentify: 'Remember key dative verbs: helfen, danken, gefallen, gehören.',
      extraExample: { german: 'Sie gibt dem Kind das Buch.', english: 'She gives the book to the child (das Kind → dem Kind).' },
    },
  },

  // Book III, Chapter 3 — Present Tense
  {
    id: 'ex-bk03ch03-1',
    chapterId: '22_9781118491409-bk03ch03',
    sectionAnchor: 'a9',
    grammarTopicId: 'verb-conjugation',
    format: 'verb_conjugation',
    prompt: 'Conjugate "lesen" (to read, vowel change e → ie) for "er": "Er ___ ein Buch."',
    acceptedAnswers: ['liest'],
    displayAnswer: 'liest',
    mistakeGuide: {
      whyIncorrect: 'Strong verbs with an e → ie vowel shift change their stem vowel in 2nd (du) and 3rd (er/sie/es) person singular.',
      grammarRule: 'lesen: ich lese, du liest, er/sie/es liest, wir lesen, ihr lest, sie/Sie lesen.',
      howToIdentify: 'Notice the stem already ends in -s, so du and er/sie/es share the form "liest".',
      extraExample: { german: 'Meine Schwester liest gern Romane.', english: 'My sister likes reading novels.' },
    },
  },
  {
    id: 'ex-bk03ch03-2',
    chapterId: '22_9781118491409-bk03ch03',
    sectionAnchor: 'a10',
    grammarTopicId: 'present-tense',
    format: 'error_correction',
    prompt: 'Fix the translation of "I am learning German":',
    options: [
      'Ich lerne Deutsch.',
      'Ich bin lerne Deutsch.',
      'Ich bin lernen Deutsch.',
      'Ich lernt Deutsch.',
    ],
    acceptedAnswers: ['Ich lerne Deutsch.'],
    displayAnswer: 'Ich lerne Deutsch.',
    mistakeGuide: {
      whyIncorrect: 'German never uses "bin" (am) + another present verb to form a progressive tense.',
      grammarRule: 'German has one present tense: "ich lerne" means "I learn", "I am learning", and "I do learn".',
      howToIdentify: 'Use only the conjugated main verb in position 2.',
      extraExample: { german: 'Wir wohnen jetzt in Hamburg.', english: 'We are living in Hamburg now.' },
    },
  },

  // Book III, Chapter 4 — Asking and Answering Questions
  {
    id: 'ex-bk03ch04-1',
    chapterId: '23_9781118491409-bk03ch04',
    sectionAnchor: 'a13',
    grammarTopicId: 'negation',
    format: 'multiple_choice',
    prompt: 'Choose "nicht" or "kein-": "Ich habe ___ Zeit." (die Zeit = time)',
    options: ['keine', 'nicht', 'kein', 'keinen'],
    acceptedAnswers: ['keine'],
    displayAnswer: 'keine',
    mistakeGuide: {
      whyIncorrect: 'You are negating an indefinite noun ("no time"). In German, "not any / no" before a noun uses kein-, declined for feminine singular (keine).',
      wrongChoiceReasons: {
        nicht: 'Use nicht for verbs, adjectives, or nouns with "the/my" — never say "nicht Zeit" here.',
        kein: 'die Zeit is feminine, so kein must take the -e ending (keine).',
        keinen: 'keinen is masculine accusative, whereas Zeit is feminine.',
      },
      grammarRule: 'Negating a noun without "the/my" → kein- (matching the noun\'s gender and case).',
      howToIdentify: 'If English says "no [noun]" or "not a [noun]", use kein-.',
      extraExample: { german: 'Er hat heute keine Lust.', english: 'He has no desire / doesn\'t feel like it today.' },
    },
  },

  // Book III, Chapter 5 — Adjectives & Adverbs
  {
    id: 'ex-bk03ch05-1',
    chapterId: '24_9781118491409-bk03ch05',
    sectionAnchor: 'a8',
    grammarTopicId: 'adjective-endings',
    format: 'fill_blank',
    prompt: 'Add the correct adjective ending: "Das ist ein kalt___ Bier." (das Bier, neuter nominative)',
    acceptedAnswers: ['es', 'kaltes'],
    displayAnswer: 'es (kaltes)',
    mistakeGuide: {
      whyIncorrect: '"ein" has no gender ending here, so the adjective "kalt" must supply the neuter -es ending from "das".',
      grammarRule: 'After uninflected ein/kein/mein, adjectives show gender: -er (masc.), -es (neuter), -e (fem.).',
      howToIdentify: 'Think: das Bier → ein kaltes Bier; der Kaffee → ein kalter Kaffee.',
      extraExample: { german: 'Wir haben ein neues Auto.', english: 'We have a new car.' },
    },
  },

  // Book III, Chapter 6 — Modal Auxiliaries
  {
    id: 'ex-bk03ch06-1',
    chapterId: '25_9781118491409-bk03ch06',
    sectionAnchor: 'a4',
    grammarTopicId: 'modal-verbs',
    format: 'sentence_order',
    prompt: 'Arrange the words to say "I can speak German well":',
    scrambledTokens: ['sprechen', 'kann', 'gut', 'Ich', 'Deutsch'],
    acceptedAnswers: ['Ich kann gut Deutsch sprechen'],
    displayAnswer: 'Ich kann gut Deutsch sprechen',
    mistakeGuide: {
      whyIncorrect: 'With a modal verb (kann), the modal sits in position 2 and the main action verb moves to the end in its infinitive form (sprechen).',
      grammarRule: 'Modal bracket: Subject + conjugated modal (pos. 2) + middle elements + infinitive (end).',
      howToIdentify: 'Find the conjugated modal (kann) for slot 2, and put the -en infinitive (sprechen) last.',
      extraExample: { german: 'Sie muss heute lange arbeiten.', english: 'She has to work for a long time today.' },
    },
  },

  // Book III, Chapter 7 — Imperative
  {
    id: 'ex-bk03ch07-1',
    chapterId: '26_9781118491409-bk03ch07',
    sectionAnchor: 'a8',
    grammarTopicId: 'imperative',
    format: 'multiple_choice',
    prompt: 'How do you politely ask a stranger "Please speak slowly!"?',
    options: [
      'Sprechen Sie bitte langsam!',
      'Sprechst du bitte langsam!',
      'Sie sprechen bitte langsam!',
      'Sprich bitte langsam!',
    ],
    acceptedAnswers: ['Sprechen Sie bitte langsam!'],
    displayAnswer: 'Sprechen Sie bitte langsam!',
    mistakeGuide: {
      whyIncorrect: 'The formal imperative puts the verb FIRST followed directly by "Sie".',
      wrongChoiceReasons: {
        'Sie sprechen bitte langsam!': 'Putting "Sie" first makes a statement ("You speak slowly"), not a command.',
        'Sprich bitte langsam!': 'Sprich is the informal singular (du) command.',
      },
      grammarRule: 'Formal imperative = Infinitive verb (pos. 1) + Sie + ... !',
      howToIdentify: 'Imperatives begin with the verb in position 1.',
      extraExample: { german: 'Kommen Sie bitte herein!', english: 'Please come in!' },
    },
  },

  // Book III, Chapter 8 — Separable- & Inseparable-Prefix Verbs
  {
    id: 'ex-bk03ch08-1',
    chapterId: '27_9781118491409-bk03ch08',
    sectionAnchor: 'a5',
    grammarTopicId: 'separable-and-inseparable-verbs',
    format: 'fill_blank',
    prompt: 'Complete using "anrufen" (separable, to phone): "Ich rufe dich morgen ___."',
    acceptedAnswers: ['an'],
    displayAnswer: 'an',
    mistakeGuide: {
      whyIncorrect: 'In a present-tense main clause, the stressed separable prefix "an-" detaches from "rufen" and moves to the end.',
      grammarRule: 'Separable prefix (an-, auf-, aus-, ein-, mit-, fern-, vor-, zu-) jumps to the end of main clauses.',
      howToIdentify: 'Check whether the prefix is stressed (ANrufen → separable) vs. unstressed (beZAHlen → inseparable).',
      extraExample: { german: 'Der Zug kommt um 14 Uhr an.', english: 'The train arrives at 2 p.m.' },
    },
  },

  // Book IV, Chapter 2 — Prepositions
  {
    id: 'ex-bk04ch02-1',
    chapterId: '30_9781118491409-bk04ch02',
    sectionAnchor: 'a9',
    grammarTopicId: 'prepositions',
    format: 'article_id',
    prompt: 'Static location ("Wo?"): "Das Buch liegt auf ___ Tisch." (der Tisch)',
    options: ['dem', 'den', 'der', 'das'],
    acceptedAnswers: ['dem'],
    displayAnswer: 'dem',
    mistakeGuide: {
      whyIncorrect: '"auf" is a two-way preposition. Because the book is resting statically ON the table (not moving onto it), use the dative case (der Tisch → dem Tisch).',
      wrongChoiceReasons: {
        den: 'den would be accusative, used for motion ("Ich lege das Buch auf den Tisch" = onto the table).',
      },
      grammarRule: 'Two-way prepositions (an, auf, hinter, in, neben, über, unter, vor, zwischen): Wo? (location) = Dative; Wohin? (motion) = Accusative.',
      howToIdentify: 'Look at the verb: liegen/stehen/sein (resting) → Dative; legen/stellen/gehen (motion) → Accusative.',
      extraExample: { german: 'Wir sitzen im (= in dem) Café.', english: 'We are sitting in the café.' },
    },
  },

  // Book IV, Chapter 4 — Present Perfect
  {
    id: 'ex-bk04ch04-1',
    chapterId: '32_9781118491409-bk04ch04',
    sectionAnchor: 'a7',
    grammarTopicId: 'present-perfect',
    format: 'multiple_choice',
    prompt: 'Choose the right auxiliary for "gehen" (to go): "Gestern ___ wir ins Kino gegangen."',
    options: ['sind', 'haben', 'waren', 'werden'],
    acceptedAnswers: ['sind'],
    displayAnswer: 'sind',
    mistakeGuide: {
      whyIncorrect: '"gehen" expresses movement from one place to another without a direct object, so it forms the present perfect with "sein" (wir sind), not "haben".',
      wrongChoiceReasons: {
        haben: 'Most verbs use haben, but motion/change-of-state verbs (gehen, fahren, kommen, fliegen, bleiben) require sein.',
        waren: 'waren + gegangen would be Past Perfect ("had gone"), not Present Perfect.',
      },
      grammarRule: 'Present Perfect = present tense of haben or sein (pos. 2) + past participle (end).',
      howToIdentify: 'Ask: does the verb show travel/motion from A to B or change of state? If yes → sein.',
      extraExample: { german: 'Der Zug ist pünktlich angekommen.', english: 'The train arrived on time.' },
    },
  },

  // Book IV, Chapter 7 — Subjunctive
  {
    id: 'ex-bk04ch07-1',
    chapterId: '35_9781118491409-bk04ch07',
    sectionAnchor: 'a7',
    grammarTopicId: 'subjunctive',
    format: 'multiple_choice',
    prompt: 'How do Germans naturally say "If I had more time..."?',
    options: [
      'Wenn ich mehr Zeit hätte...',
      'Wenn ich mehr Zeit würde haben...',
      'Wenn ich mehr Zeit hatte...',
      'Wenn ich mehr Zeit habe...',
    ],
    acceptedAnswers: ['Wenn ich mehr Zeit hätte...'],
    displayAnswer: 'Wenn ich mehr Zeit hätte...',
    mistakeGuide: {
      whyIncorrect: 'For haben, sein, and modal verbs, German uses the direct Subjunctive II forms (hätte, wäre, könnte) instead of "würde ... haben".',
      wrongChoiceReasons: {
        'Wenn ich mehr Zeit hatte...': 'hatte (no umlaut) is simple past ("when/if I had" in reality), not hypothetical Subjunctive II.',
      },
      grammarRule: 'Simple past hatte → add umlaut → Subjunctive II hätte ("would have / had hypothetically").',
      howToIdentify: 'Look for the umlaut on wäre, hätte, könnte, müsste, dürfte.',
      extraExample: { german: 'Wenn ich in Berlin wäre, würde ich dich besuchen.', english: 'If I were in Berlin, I would visit you.' },
    },
  },
];
