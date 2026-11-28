import type {
  BookmarkRecord,
  BookToc,
  ChapterDocument,
  ChapterSegmentsDocument,
  GermanSegment,
  LearningBackupData,
  LexiconEntry,
  NoteRecord,
  PersistenceSummary,
  SavedSentenceItem,
  SavedVocabItem,
  SearchIndexDocument,
  VerbEntry,
} from '../types/book';

const DB_NAME = 'german-all-in-one-db';
const DB_VERSION = 1;

const STORES = {
  kv: 'kv',
  bookmarks: 'bookmarks',
  notes: 'notes',
  vocab: 'vocab',
  sentences: 'sentences',
  chapters: 'chapters',
  segments: 'segments',
} as const;

type StoreName = (typeof STORES)[keyof typeof STORES];

interface KvRow<T = unknown> {
  key: string;
  value: T;
}

interface StoredSegmentRecord {
  chapterId: string;
  file: string;
  segments: GermanSegment[];
}

export interface ImportedBookBundle {
  toc: BookToc;
  searchIndex?: SearchIndexDocument;
  verbs?: VerbEntry[];
  lexicon?: LexiconEntry[];
  chapters?: ChapterDocument[];
  segments?: ChapterSegmentsDocument[];
}

let dbPromise: Promise<IDBDatabase | null> | null = null;

export function isIndexedDbSupported(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

function openDb(): Promise<IDBDatabase | null> {
  if (!isIndexedDbSupported()) {
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORES.kv)) {
          db.createObjectStore(STORES.kv, { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains(STORES.bookmarks)) {
          db.createObjectStore(STORES.bookmarks, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORES.notes)) {
          db.createObjectStore(STORES.notes, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORES.vocab)) {
          db.createObjectStore(STORES.vocab, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORES.sentences)) {
          db.createObjectStore(STORES.sentences, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORES.chapters)) {
          db.createObjectStore(STORES.chapters, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORES.segments)) {
          db.createObjectStore(STORES.segments, { keyPath: 'chapterId' });
        }
      };

      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => {
          db.close();
          dbPromise = null;
        };
        resolve(db);
      };

      request.onerror = () => {
        dbPromise = null;
        resolve(null);
      };
    } catch {
      dbPromise = null;
      resolve(null);
    }
  });

  return dbPromise;
}

function txPromise<T>(
  storeName: StoreName,
  mode: IDBTransactionMode,
  fn: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T | null> {
  return openDb().then(
    (db) =>
      new Promise((resolve) => {
        if (!db) {
          resolve(null);
          return;
        }
        try {
          const tx = db.transaction(storeName, mode);
          const store = tx.objectStore(storeName);
          const req = fn(store);
          req.onsuccess = () => resolve(req.result ?? null);
          req.onerror = () => resolve(null);
        } catch {
          resolve(null);
        }
      }),
  );
}

async function replaceAllInStore<T>(storeName: StoreName, items: T[]): Promise<void> {
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      store.clear();
      for (const item of items) {
        store.put(item);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

async function getAllFromStore<T>(storeName: StoreName): Promise<T[] | null> {
  const res = await txPromise<T[]>(storeName, 'readonly', (s) => s.getAll());
  return Array.isArray(res) ? res : null;
}

export async function idbGetKv<T>(key: string): Promise<T | null> {
  const row = await txPromise<KvRow<T>>(STORES.kv, 'readonly', (s) => s.get(key));
  return row ? row.value : null;
}

export async function idbSetKv<T>(key: string, value: T): Promise<void> {
  await txPromise(STORES.kv, 'readwrite', (s) => s.put({ key, value }));
}

export async function idbSyncBookmarks(items: BookmarkRecord[]): Promise<void> {
  await replaceAllInStore(STORES.bookmarks, items);
}

export async function idbSyncNotes(items: NoteRecord[]): Promise<void> {
  await replaceAllInStore(STORES.notes, items);
}

export async function idbSyncVocab(items: SavedVocabItem[]): Promise<void> {
  await replaceAllInStore(STORES.vocab, items);
}

export async function idbSyncSentences(items: SavedSentenceItem[]): Promise<void> {
  await replaceAllInStore(STORES.sentences, items);
}

export async function idbCacheChapter(chapter: ChapterDocument): Promise<void> {
  await txPromise(STORES.chapters, 'readwrite', (s) => s.put(chapter));
}

export async function idbGetCachedChapter(chapterId: string): Promise<ChapterDocument | null> {
  return txPromise<ChapterDocument>(STORES.chapters, 'readonly', (s) => s.get(chapterId));
}

export async function idbCacheSegments(doc: ChapterSegmentsDocument): Promise<void> {
  const row: StoredSegmentRecord = {
    chapterId: doc.chapterId,
    file: doc.file,
    segments: doc.segments,
  };
  await txPromise(STORES.segments, 'readwrite', (s) => s.put(row));
}

export async function idbGetCachedSegments(
  chapterId: string,
): Promise<ChapterSegmentsDocument | null> {
  const row = await txPromise<StoredSegmentRecord>(STORES.segments, 'readonly', (s) =>
    s.get(chapterId),
  );
  if (!row) return null;
  return { chapterId: row.chapterId, file: row.file, segments: row.segments };
}

/**
 * Hydrates learning data from IndexedDB on boot, or performs a one-time lossless
 * migration of existing localStorage data into IndexedDB if IndexedDB has not yet
 * been initialized.
 */
export async function hydrateOrMigrateLearningData(
  localFallback: LearningBackupData,
): Promise<LearningBackupData | null> {
  const db = await openDb();
  if (!db) return null;

  const migrated = await idbGetKv<boolean>('migratedFromLocalStorage');
  if (!migrated) {
    await persistFullLearningData(localFallback);
    await idbSetKv('migratedFromLocalStorage', true);
    return localFallback;
  }

  const [
    lastLocation,
    typography,
    ui,
    audio,
    readSections,
    exerciseAttempts,
    bookmarks,
    notes,
    vocab,
    sentences,
  ] = await Promise.all([
    idbGetKv<LearningBackupData['lastLocation']>('lastLocation'),
    idbGetKv<LearningBackupData['typography']>('typography'),
    idbGetKv<LearningBackupData['ui']>('ui'),
    idbGetKv<LearningBackupData['audio']>('audio'),
    idbGetKv<LearningBackupData['readSections']>('readSections'),
    idbGetKv<LearningBackupData['exerciseAttempts']>('exerciseAttempts'),
    getAllFromStore<BookmarkRecord>(STORES.bookmarks),
    getAllFromStore<NoteRecord>(STORES.notes),
    getAllFromStore<SavedVocabItem>(STORES.vocab),
    getAllFromStore<SavedSentenceItem>(STORES.sentences),
  ]);

  return {
    lastLocation: lastLocation ?? localFallback.lastLocation,
    typography: typography ?? localFallback.typography,
    ui: ui ?? localFallback.ui,
    audio: audio ?? localFallback.audio,
    readSections: readSections ?? localFallback.readSections,
    exerciseAttempts: exerciseAttempts ?? localFallback.exerciseAttempts,
    bookmarks: bookmarks ?? localFallback.bookmarks,
    notes: notes ?? localFallback.notes,
    savedVocab: vocab ?? localFallback.savedVocab,
    savedSentences: sentences ?? localFallback.savedSentences,
  };
}

export async function persistFullLearningData(data: LearningBackupData): Promise<void> {
  const db = await openDb();
  if (!db) return;

  await Promise.all([
    idbSetKv('lastLocation', data.lastLocation),
    idbSetKv('typography', data.typography),
    idbSetKv('ui', data.ui),
    idbSetKv('audio', data.audio),
    idbSetKv('readSections', data.readSections),
    idbSetKv('exerciseAttempts', data.exerciseAttempts),
    idbSyncBookmarks(data.bookmarks),
    idbSyncNotes(data.notes),
    idbSyncVocab(data.savedVocab),
    idbSyncSentences(data.savedSentences),
    idbSetKv('migratedFromLocalStorage', true),
  ]);
}

export async function idbImportBookBundle(bundle: ImportedBookBundle): Promise<{
  chaptersStored: number;
  segmentsStored: number;
}> {
  await idbSetKv('importedToc', bundle.toc);
  if (bundle.searchIndex) await idbSetKv('importedSearchIndex', bundle.searchIndex);
  if (bundle.verbs) await idbSetKv('importedVerbs', bundle.verbs);
  if (bundle.lexicon) await idbSetKv('importedLexicon', bundle.lexicon);

  let chaptersStored = 0;
  if (Array.isArray(bundle.chapters)) {
    for (const ch of bundle.chapters) {
      if (ch && typeof ch.id === 'string') {
        await idbCacheChapter(ch);
        chaptersStored++;
      }
    }
  }

  let segmentsStored = 0;
  if (Array.isArray(bundle.segments)) {
    for (const segDoc of bundle.segments) {
      if (segDoc && typeof segDoc.chapterId === 'string') {
        await idbCacheSegments(segDoc);
        segmentsStored++;
      }
    }
  }

  return { chaptersStored, segmentsStored };
}

export async function idbGetImportedBootData(): Promise<{
  toc: BookToc | null;
  searchIndex: SearchIndexDocument | null;
  verbs: VerbEntry[] | null;
  lexicon: LexiconEntry[] | null;
}> {
  const [toc, searchIndex, verbs, lexicon] = await Promise.all([
    idbGetKv<BookToc>('importedToc'),
    idbGetKv<SearchIndexDocument>('importedSearchIndex'),
    idbGetKv<VerbEntry[]>('importedVerbs'),
    idbGetKv<LexiconEntry[]>('importedLexicon'),
  ]);
  return { toc, searchIndex, verbs, lexicon };
}

export async function idbGetPersistenceSummary(): Promise<PersistenceSummary> {
  const db = await openDb();
  if (!db) {
    return {
      indexedDbAvailable: false,
      dbName: DB_NAME,
      cachedChapterCount: 0,
      cachedSegmentChapterCount: 0,
      importedBundleStored: false,
    };
  }

  const [chapterCount, segmentCount, importedToc] = await Promise.all([
    txPromise<number>(STORES.chapters, 'readonly', (s) => s.count()),
    txPromise<number>(STORES.segments, 'readonly', (s) => s.count()),
    idbGetKv<BookToc>('importedToc'),
  ]);

  return {
    indexedDbAvailable: true,
    dbName: DB_NAME,
    cachedChapterCount: chapterCount ?? 0,
    cachedSegmentChapterCount: segmentCount ?? 0,
    importedBundleStored: Boolean(importedToc),
  };
}
