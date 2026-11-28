export type ThemeMode = 'light' | 'dark' | 'system';
export type FontFamilyChoice = 'system' | 'sans' | 'serif';
export type ParagraphSpacingChoice = 'compact' | 'comfortable' | 'spacious';
export type ReadingWidthChoice = 'narrow' | 'medium' | 'wide';

export interface TypographyPreferences {
  fontSize: number; // 80 to 160 (%)
  fontFamily: FontFamilyChoice;
  lineHeight: number; // 1.45 to 2.0
  paragraphSpacing: ParagraphSpacingChoice;
  contentWidth: ReadingWidthChoice;
  theme: ThemeMode;
}

export interface UiPreferences {
  sidebarOpen: boolean;
  distractionFree: boolean;
}

export type SpeechRate = 0.75 | 0.85 | 1.0 | 1.15;

export interface AudioPreferences {
  rate: SpeechRate;
  voiceURI: string | null;
}

export type SpeechStatus = 'idle' | 'playing' | 'paused';

export interface SpeechQueueItem {
  text: string;
  segId?: string | null;
  speaker?: string;
}

export type ConceptMasteryStatus =
  | 'unread'
  | 'read'
  | 'practised'
  | 'understood_provisionally'
  | 'needs_revision';

export type ExerciseFormat =
  | 'multiple_choice'
  | 'fill_blank'
  | 'article_id'
  | 'verb_conjugation'
  | 'sentence_order'
  | 'translation'
  | 'error_correction'
  | 'listening_tts'
  | 'word_match';

export interface ExerciseMistakeGuide {
  whyIncorrect: string;
  wrongChoiceReasons?: Record<string, string>;
  grammarRule: string;
  howToIdentify: string;
  extraExample: { german: string; english: string };
}

export interface ExerciseItem {
  id: string;
  chapterId: string;
  sectionAnchor: string;
  grammarTopicId?: string;
  format: ExerciseFormat;
  prompt: string;
  germanContext?: string;
  ttsText?: string;
  options?: string[];
  scrambledTokens?: string[];
  matchPairs?: Array<{ german: string; english: string }>;
  acceptedAnswers: string[];
  displayAnswer: string;
  mistakeGuide: ExerciseMistakeGuide;
}

export interface ExerciseAttemptRecord {
  exerciseId: string;
  chapterId: string;
  attempts: number;
  correctCount: number;
  lastCorrect: boolean;
  lastAnsweredAt: string;
}

export interface SrsState {
  intervalDays: number;
  ease: number;
  reps: number;
  lapses: number;
  dueAt: string;
  lastOutcome: 'again' | 'good' | 'easy' | null;
}

export interface SavedVocabItem {
  id: string;
  german: string;
  english: string;
  article: string | null;
  gender: string | null;
  plural: string | null;
  pos: string;
  exampleSentence: string | null;
  exampleTranslation: string | null;
  phonetic: string | null;
  sourceChapterId: string;
  sourceSectionAnchor: string;
  sourceLabel: string;
  notes: string;
  createdAt: string;
  srs: SrsState;
}

export interface SavedSentenceItem {
  id: string;
  german: string;
  english: string;
  wordBreakdown: WordBreakdownToken[];
  grammarRefs: string[];
  structurePattern: string | null;
  sourceChapterId: string;
  sourceSectionAnchor: string;
  sourceLabel: string;
  createdAt: string;
  srs: SrsState;
}

export interface TocSection {
  id: string;
  anchor: string;
  title: string;
  level: 1 | 2;
  parentAnchor?: string | null;
}

export interface TocChapter {
  id: string;
  file: string;
  title: string;
  available: boolean;
  sections: TocSection[];
}

export interface TocBook {
  id: string;
  title: string;
  file: string;
  chapters: TocChapter[];
}

export interface BookToc {
  bookTitle: string;
  books: TocBook[];
  availableChapters?: string[];
  sampleChapters: string[];
}

export interface SearchIndexEntry {
  chapterId: string;
  chapterTitle: string;
  anchor: string;
  sectionTitle: string;
  text: string;
}

export interface SearchIndexDocument {
  entries: SearchIndexEntry[];
}

export interface SearchableSection {
  anchor: string;
  title: string;
  text: string;
}

export interface ChapterDocument {
  id: string;
  file: string;
  chapterLabel: string;
  title: string;
  sections: TocSection[];
  searchableSections: SearchableSection[];
  html: string;
}

export interface BookmarkRecord {
  id: string;
  chapterId: string;
  anchor: string;
  chapterTitle: string;
  sectionTitle: string;
  createdAt: string;
}

export interface NoteRecord {
  id: string;
  chapterId: string;
  anchor: string;
  sectionTitle: string;
  content: string;
  updatedAt: string;
}

export interface ReadingLocation {
  chapterId: string;
  anchor: string;
}

export interface WordBreakdownToken {
  token: string;
  baseForm: string | null;
  article: string | null;
  gender: string | null;
  pos: string;
  grammarRole: string | null;
  meaning: string | null;
  provenance: string;
}

export type TranslationProvenance =
  | 'textbook'
  | 'textbook_crossref'
  | 'generated'
  | 'none';

export interface GermanSegment {
  id: string;
  german: string;
  speaker?: string;
  contentType: string;
  bookId: string;
  chapterId: string;
  sectionAnchor: string;
  sourceFile: string;
  sourceLocation: string;
  phoneticGuide: string | null;
  textbookTranslation: string | null;
  appTranslation: string | null;
  translationProvenance: TranslationProvenance;
  wordBreakdown: WordBreakdownToken[];
  structurePattern: string | null;
  grammarRefs: string[];
  explanationNotes: string[];
  status: string;
  needsReview: boolean;
}

export interface ChapterSegmentsDocument {
  chapterId: string;
  file: string;
  segments: GermanSegment[];
}

export interface LexiconOccurrence {
  chapterId: string;
  sectionAnchor: string;
  contextualMeaning: string;
  segmentId: string;
}

export interface LexiconEntry {
  german: string;
  baseForm: string;
  article: string | null;
  gender: string | null;
  plural: string | null;
  pos: string;
  phonetic: string | null;
  english: string;
  sources: string[];
  provenance: string;
  occurrences: LexiconOccurrence[];
}

export interface VerbEntry {
  infinitive: string;
  english: string;
  category: string;
  anchor: string;
  stem: string | null;
  vowelChange: string | null;
  present: string | null;
  simplePast: string | null;
  pastParticiple: string | null;
  auxiliary: string | null;
  presentSubjunctive: string | null;
  imperative: string | null;
  source: string;
}

export interface GrammarExample {
  german: string;
  english: string;
  note: string;
}

export interface GrammarTopic {
  id: string;
  title: string;
  plainEnglishTerm: string;
  sourceRef: {
    label: string;
    chapterId: string;
    anchor: string;
  };
  prerequisiteIds?: string[];
  whatIsIt: string;
  whyDoesItExist: string;
  howItWorks: string;
  rulesVsExceptions: {
    generalRule: string;
    commonPattern: string;
    exceptions: string;
  };
  examples: GrammarExample[];
  howToRecognise: string;
  howToUse: string;
  mistakesToAvoid: string;
  quickCheck: {
    prompt: string;
    answer: string;
    explanation: string;
  };
}

export interface LearningBackupData {
  lastLocation: ReadingLocation;
  typography: TypographyPreferences;
  ui: UiPreferences;
  audio: AudioPreferences;
  bookmarks: BookmarkRecord[];
  notes: NoteRecord[];
  readSections: Record<string, boolean>;
  savedVocab: SavedVocabItem[];
  savedSentences: SavedSentenceItem[];
  exerciseAttempts: Record<string, ExerciseAttemptRecord>;
}

export interface LearningBackupV1 {
  schemaVersion: 1;
  app: 'german-all-in-one-reader';
  exportedAt: string;
  data: LearningBackupData;
}

export type BackupImportMode = 'merge' | 'replace';

export interface PersistenceSummary {
  indexedDbAvailable: boolean;
  dbName: string;
  cachedChapterCount: number;
  cachedSegmentChapterCount: number;
  importedBundleStored: boolean;
}
