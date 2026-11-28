import type {
  AudioPreferences,
  BookmarkRecord,
  ExerciseAttemptRecord,
  LearningBackupData,
  NoteRecord,
  ReadingLocation,
  SavedSentenceItem,
  SavedVocabItem,
  SpeechRate,
  TypographyPreferences,
  UiPreferences,
} from '../types/book';
import {
  idbSetKv,
  idbSyncBookmarks,
  idbSyncNotes,
  idbSyncSentences,
  idbSyncVocab,
} from './db';

const KEYS = {
  typography: 'gd_typography_v1',
  ui: 'gd_ui_v1',
  audio: 'gd_audio_v1',
  bookmarks: 'gd_bookmarks_v1',
  notes: 'gd_notes_v1',
  readSections: 'gd_read_sections_v1',
  lastLocation: 'gd_last_location_v1',
  vocab: 'gd_vocab_v1',
  savedSentences: 'gd_saved_sentences_v1',
  exerciseAttempts: 'gd_exercise_attempts_v1',
} as const;

export const DEFAULT_AUDIO: AudioPreferences = {
  rate: 1.0,
  voiceURI: null,
};

export const DEFAULT_TYPOGRAPHY: TypographyPreferences = {
  fontSize: 105,
  fontFamily: 'serif',
  lineHeight: 1.7,
  paragraphSpacing: 'comfortable',
  contentWidth: 'medium',
  theme: 'system',
};

export const DEFAULT_UI: UiPreferences = {
  sidebarOpen: true,
  distractionFree: false,
};

export const DEFAULT_LOCATION: ReadingLocation = {
  chapterId: '05_9781118491409-bk01ch01',
  anchor: 'a1',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadTypographyPrefs(): TypographyPreferences {
  const saved = readJson<Partial<TypographyPreferences>>(KEYS.typography, {});
  return {
    ...DEFAULT_TYPOGRAPHY,
    ...saved,
    fontSize: Math.min(160, Math.max(80, Number(saved.fontSize ?? DEFAULT_TYPOGRAPHY.fontSize))),
    lineHeight: Math.min(2.0, Math.max(1.4, Number(saved.lineHeight ?? DEFAULT_TYPOGRAPHY.lineHeight))),
  };
}

export function saveTypographyPrefs(prefs: TypographyPreferences): void {
  writeJson(KEYS.typography, prefs);
  void idbSetKv('typography', prefs);
}

export function loadUiPrefs(): UiPreferences {
  const saved = readJson<Partial<UiPreferences>>(KEYS.ui, {});
  return { ...DEFAULT_UI, ...saved };
}

export function saveUiPrefs(prefs: UiPreferences): void {
  writeJson(KEYS.ui, prefs);
  void idbSetKv('ui', prefs);
}

export function loadBookmarks(): BookmarkRecord[] {
  return readJson<BookmarkRecord[]>(KEYS.bookmarks, []);
}

export function saveBookmarks(items: BookmarkRecord[]): void {
  writeJson(KEYS.bookmarks, items);
  void idbSyncBookmarks(items);
}

export function loadNotes(): NoteRecord[] {
  return readJson<NoteRecord[]>(KEYS.notes, []);
}

export function saveNotes(items: NoteRecord[]): void {
  writeJson(KEYS.notes, items);
  void idbSyncNotes(items);
}

export function loadReadSections(): Record<string, boolean> {
  return readJson<Record<string, boolean>>(KEYS.readSections, {});
}

export function saveReadSections(map: Record<string, boolean>): void {
  writeJson(KEYS.readSections, map);
  void idbSetKv('readSections', map);
}

export function loadLastLocation(): ReadingLocation {
  return readJson<ReadingLocation>(KEYS.lastLocation, DEFAULT_LOCATION);
}

export function saveLastLocation(loc: ReadingLocation): void {
  writeJson(KEYS.lastLocation, loc);
  void idbSetKv('lastLocation', loc);
}

export function loadAudioPrefs(): AudioPreferences {
  const saved = readJson<Partial<AudioPreferences>>(KEYS.audio, {});
  const validRates: SpeechRate[] = [0.75, 0.85, 1.0, 1.15];
  const rate = validRates.includes(saved.rate as SpeechRate)
    ? (saved.rate as SpeechRate)
    : DEFAULT_AUDIO.rate;
  return {
    rate,
    voiceURI: typeof saved.voiceURI === 'string' ? saved.voiceURI : null,
  };
}

export function saveAudioPrefs(prefs: AudioPreferences): void {
  writeJson(KEYS.audio, prefs);
  void idbSetKv('audio', prefs);
}

export function loadSavedVocab(): SavedVocabItem[] {
  return readJson<SavedVocabItem[]>(KEYS.vocab, []);
}

export function saveSavedVocab(items: SavedVocabItem[]): void {
  writeJson(KEYS.vocab, items);
  void idbSyncVocab(items);
}

export function loadSavedSentences(): SavedSentenceItem[] {
  return readJson<SavedSentenceItem[]>(KEYS.savedSentences, []);
}

export function saveSavedSentences(items: SavedSentenceItem[]): void {
  writeJson(KEYS.savedSentences, items);
  void idbSyncSentences(items);
}

export function loadExerciseAttempts(): Record<string, ExerciseAttemptRecord> {
  return readJson<Record<string, ExerciseAttemptRecord>>(KEYS.exerciseAttempts, {});
}

export function saveExerciseAttempts(map: Record<string, ExerciseAttemptRecord>): void {
  writeJson(KEYS.exerciseAttempts, map);
  void idbSetKv('exerciseAttempts', map);
}

export function writeLocalSnapshotToLocalStorage(data: LearningBackupData): void {
  writeJson(KEYS.lastLocation, data.lastLocation);
  writeJson(KEYS.typography, data.typography);
  writeJson(KEYS.ui, data.ui);
  writeJson(KEYS.audio, data.audio);
  writeJson(KEYS.bookmarks, data.bookmarks);
  writeJson(KEYS.notes, data.notes);
  writeJson(KEYS.readSections, data.readSections);
  writeJson(KEYS.vocab, data.savedVocab);
  writeJson(KEYS.savedSentences, data.savedSentences);
  writeJson(KEYS.exerciseAttempts, data.exerciseAttempts);
}
