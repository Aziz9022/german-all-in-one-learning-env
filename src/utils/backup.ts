import type {
  BookmarkRecord,
  ExerciseAttemptRecord,
  LearningBackupData,
  LearningBackupV1,
  NoteRecord,
  SavedSentenceItem,
  SavedVocabItem,
} from '../types/book';
import {
  DEFAULT_AUDIO,
  DEFAULT_LOCATION,
  DEFAULT_TYPOGRAPHY,
  DEFAULT_UI,
} from './storage';
import type { ImportedBookBundle } from './db';

export function buildLearningBackup(data: LearningBackupData): LearningBackupV1 {
  return {
    schemaVersion: 1,
    app: 'german-all-in-one-reader',
    exportedAt: new Date().toISOString(),
    data,
  };
}

export function triggerBackupDownload(backup: LearningBackupV1): void {
  const dateStamp = backup.exportedAt.slice(0, 10);
  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `german-all-in-one-backup-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function validateLearningBackupJson(
  rawText: string,
): { ok: true; backup: LearningBackupV1 } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'File is not valid JSON.' };
  }

  if (!isRecord(parsed)) {
    return { ok: false, error: 'Backup root must be a JSON object.' };
  }
  if (parsed.schemaVersion !== 1) {
    return {
      ok: false,
      error: `Unsupported backup schemaVersion (${String(parsed.schemaVersion ?? 'missing')}). Expected version 1.`,
    };
  }
  if (parsed.app !== 'german-all-in-one-reader') {
    return {
      ok: false,
      error: 'This JSON file does not match the German All-in-One Reader backup format.',
    };
  }
  if (!isRecord(parsed.data)) {
    return { ok: false, error: 'Backup is missing the required "data" payload.' };
  }

  const d = parsed.data;
  if (!Array.isArray(d.bookmarks) || !Array.isArray(d.notes) || !Array.isArray(d.savedVocab) || !Array.isArray(d.savedSentences)) {
    return {
      ok: false,
      error: 'Backup "data" must include bookmarks, notes, savedVocab, and savedSentences arrays.',
    };
  }
  if (!isRecord(d.readSections) || !isRecord(d.exerciseAttempts)) {
    return {
      ok: false,
      error: 'Backup "data" must include readSections and exerciseAttempts maps.',
    };
  }

  const normalized: LearningBackupV1 = {
    schemaVersion: 1,
    app: 'german-all-in-one-reader',
    exportedAt:
      typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
    data: {
      lastLocation:
        isRecord(d.lastLocation) &&
        typeof d.lastLocation.chapterId === 'string' &&
        typeof d.lastLocation.anchor === 'string'
          ? { chapterId: d.lastLocation.chapterId, anchor: d.lastLocation.anchor }
          : DEFAULT_LOCATION,
      typography: isRecord(d.typography)
        ? { ...DEFAULT_TYPOGRAPHY, ...d.typography }
        : DEFAULT_TYPOGRAPHY,
      ui: isRecord(d.ui) ? { ...DEFAULT_UI, ...d.ui } : DEFAULT_UI,
      audio: isRecord(d.audio) ? { ...DEFAULT_AUDIO, ...d.audio } : DEFAULT_AUDIO,
      bookmarks: d.bookmarks as BookmarkRecord[],
      notes: d.notes as NoteRecord[],
      readSections: d.readSections as Record<string, boolean>,
      savedVocab: d.savedVocab as SavedVocabItem[],
      savedSentences: d.savedSentences as SavedSentenceItem[],
      exerciseAttempts: d.exerciseAttempts as Record<string, ExerciseAttemptRecord>,
    },
  };

  return { ok: true, backup: normalized };
}

export function mergeLearningData(
  current: LearningBackupData,
  incoming: LearningBackupData,
): LearningBackupData {
  // Bookmarks: deduplicate by id
  const bookmarkMap = new Map<string, BookmarkRecord>();
  for (const b of current.bookmarks) bookmarkMap.set(b.id, b);
  for (const b of incoming.bookmarks) {
    if (!bookmarkMap.has(b.id)) bookmarkMap.set(b.id, b);
  }

  // Notes: deduplicate by section (chapterId#anchor), keeping newest updatedAt
  const noteMap = new Map<string, NoteRecord>();
  for (const n of current.notes) noteMap.set(`${n.chapterId}#${n.anchor}`, n);
  for (const n of incoming.notes) {
    const key = `${n.chapterId}#${n.anchor}`;
    const existing = noteMap.get(key);
    if (!existing || n.updatedAt > existing.updatedAt) {
      noteMap.set(key, n);
    }
  }

  // Vocab: deduplicate by lowercase German form, preserving existing notes if incoming note is blank
  const vocabMap = new Map<string, SavedVocabItem>();
  for (const v of current.savedVocab) vocabMap.set(v.german.toLowerCase(), v);
  for (const v of incoming.savedVocab) {
    const key = v.german.toLowerCase();
    const existing = vocabMap.get(key);
    if (!existing) {
      vocabMap.set(key, v);
    } else if (!existing.notes && v.notes) {
      vocabMap.set(key, { ...existing, notes: v.notes });
    }
  }

  // Sentences: deduplicate by exact German sentence
  const sentenceMap = new Map<string, SavedSentenceItem>();
  for (const s of current.savedSentences) sentenceMap.set(s.german, s);
  for (const s of incoming.savedSentences) {
    if (!sentenceMap.has(s.german)) sentenceMap.set(s.german, s);
  }

  // Read sections: union of true flags
  const mergedRead: Record<string, boolean> = { ...current.readSections };
  for (const [k, val] of Object.entries(incoming.readSections)) {
    if (val) mergedRead[k] = true;
  }

  // Exercise attempts: keep whichever record has newer lastAnsweredAt (or more attempts)
  const mergedAttempts: Record<string, ExerciseAttemptRecord> = {
    ...current.exerciseAttempts,
  };
  for (const [id, rec] of Object.entries(incoming.exerciseAttempts)) {
    const existing = mergedAttempts[id];
    if (
      !existing ||
      rec.lastAnsweredAt > existing.lastAnsweredAt ||
      (rec.lastAnsweredAt === existing.lastAnsweredAt && rec.attempts > existing.attempts)
    ) {
      mergedAttempts[id] = rec;
    }
  }

  return {
    lastLocation: current.lastLocation,
    typography: current.typography,
    ui: current.ui,
    audio: current.audio,
    bookmarks: Array.from(bookmarkMap.values()),
    notes: Array.from(noteMap.values()),
    readSections: mergedRead,
    savedVocab: Array.from(vocabMap.values()),
    savedSentences: Array.from(sentenceMap.values()),
    exerciseAttempts: mergedAttempts,
  };
}

export function validateLocalBookBundleJson(
  rawText: string,
): { ok: true; bundle: ImportedBookBundle } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'Book bundle file is not valid JSON.' };
  }
  if (!isRecord(parsed) || !isRecord(parsed.toc) || !Array.isArray(parsed.toc.books)) {
    return {
      ok: false,
      error: 'Local book bundle must contain a valid "toc" object with a "books" array.',
    };
  }
  return { ok: true, bundle: parsed as unknown as ImportedBookBundle };
}
