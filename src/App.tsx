import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen } from 'lucide-react';
import type {
  BackupImportMode,
  BookmarkRecord,
  BookToc,
  ChapterDocument,
  ChapterSegmentsDocument,
  ExerciseAttemptRecord,
  ExerciseItem,
  GermanSegment,
  LearningBackupData,
  LearningBackupV1,
  LexiconEntry,
  NoteRecord,
  ReadingLocation,
  SavedSentenceItem,
  SavedVocabItem,
  SearchIndexDocument,
  TocChapter,
  TypographyPreferences,
  UiPreferences,
  VerbEntry,
} from './types/book';
import {
  loadAudioPrefs,
  loadBookmarks,
  loadExerciseAttempts,
  loadLastLocation,
  loadNotes,
  loadReadSections,
  loadSavedSentences,
  loadSavedVocab,
  loadTypographyPrefs,
  loadUiPrefs,
  saveBookmarks,
  saveExerciseAttempts,
  saveLastLocation,
  saveNotes,
  saveReadSections,
  saveSavedSentences,
  saveSavedVocab,
  saveTypographyPrefs,
  saveUiPrefs,
  writeLocalSnapshotToLocalStorage,
} from './utils/storage';
import {
  hydrateOrMigrateLearningData,
  idbCacheChapter,
  idbCacheSegments,
  idbGetCachedChapter,
  idbGetCachedSegments,
  idbGetImportedBootData,
  persistFullLearningData,
  type ImportedBookBundle,
} from './utils/db';
import { mergeLearningData } from './utils/backup';
import { resolvePublicAssetUrl } from './utils/assetUrl';
import { lookupWordLocally } from './utils/lookup';
import {
  advanceSrsState,
  computeChapterMasteryStatus,
  createInitialSrsState,
} from './utils/srs';
import { EXERCISES } from './data/exercises';
import { useSpeech } from './hooks/useSpeech';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { ChapterReader } from './components/ChapterReader';
import { TypographyPopover } from './components/TypographyPopover';
import { NotesDrawer } from './components/NotesDrawer';
import { SearchModal } from './components/SearchModal';
import { ContextualPanel, type ContextualSelection } from './components/ContextualPanel';
import { ReferenceDrawer, type ReferenceTab } from './components/ReferenceDrawer';
import { AudioPopover } from './components/AudioPopover';
import { AudioMiniBar } from './components/AudioMiniBar';
import { SectionPractice } from './components/SectionPractice';
import { VocabularyDrawer } from './components/VocabularyDrawer';
import { DataBackupModal } from './components/DataBackupModal';

const FONT_STACKS: Record<TypographyPreferences['fontFamily'], string> = {
  system: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  sans: '"Inter", "Segoe UI", Arial, Helvetica, sans-serif',
  serif: 'Georgia, Cambria, "Times New Roman", Times, serif',
};

const PARA_SPACINGS: Record<TypographyPreferences['paragraphSpacing'], string> = {
  compact: '0.65rem',
  comfortable: '1.05rem',
  spacious: '1.5rem',
};

const CONTENT_WIDTHS: Record<TypographyPreferences['contentWidth'], string> = {
  narrow: '58ch',
  medium: '72ch',
  wide: '88ch',
};

export function App() {
  const [toc, setToc] = useState<BookToc | null>(null);
  const [searchIndex, setSearchIndex] = useState<SearchIndexDocument | null>(null);
  const [loadedChapters, setLoadedChapters] = useState<Record<string, ChapterDocument>>({});
  const [loadedSegments, setLoadedSegments] = useState<Record<string, Record<string, GermanSegment>>>({});
  const [verbs, setVerbs] = useState<VerbEntry[]>([]);
  const [lexicon, setLexicon] = useState<LexiconEntry[]>([]);
  const [loadingChapterId, setLoadingChapterId] = useState<string | null>(null);
  const [location, setLocation] = useState<ReadingLocation>(loadLastLocation);
  const [scrollRequest, setScrollRequest] = useState<{ anchor: string; seq: number }>(() => ({
    anchor: loadLastLocation().anchor,
    seq: 0,
  }));
  const [pendingUnavailable, setPendingUnavailable] = useState<TocChapter | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [typography, setTypography] = useState<TypographyPreferences>(loadTypographyPrefs);
  const [ui, setUi] = useState<UiPreferences>(loadUiPrefs);
  const [bookmarks, setBookmarks] = useState<BookmarkRecord[]>(loadBookmarks);
  const [notes, setNotes] = useState<NoteRecord[]>(loadNotes);
  const [readSections, setReadSections] = useState<Record<string, boolean>>(loadReadSections);
  const [savedVocab, setSavedVocab] = useState<SavedVocabItem[]>(loadSavedVocab);
  const [savedSentences, setSavedSentences] = useState<SavedSentenceItem[]>(loadSavedSentences);
  const [exerciseAttempts, setExerciseAttempts] =
    useState<Record<string, ExerciseAttemptRecord>>(loadExerciseAttempts);

  const [typographyOpen, setTypographyOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [vocabOpen, setVocabOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [audioOpen, setAudioOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const speech = useSpeech();
  const [contextualSelection, setContextualSelection] = useState<ContextualSelection | null>(null);
  const [referenceState, setReferenceState] = useState<{
    open: boolean;
    tab: ReferenceTab;
    topicId?: string | null;
  }>({ open: false, tab: 'grammar', topicId: null });

  // Apply global CSS typography variables & Light/Dark/System theme
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--reader-font-size', `${typography.fontSize}%`);
    root.style.setProperty('--reader-font-family', FONT_STACKS[typography.fontFamily]);
    root.style.setProperty('--reader-line-height', String(typography.lineHeight));
    root.style.setProperty('--reader-para-spacing', PARA_SPACINGS[typography.paragraphSpacing]);
    root.style.setProperty('--reader-max-width', CONTENT_WIDTHS[typography.contentWidth]);

    const applyTheme = () => {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const isDark =
        typography.theme === 'dark' || (typography.theme === 'system' && prefersDark);
      root.classList.toggle('dark', isDark);
    };

    applyTheme();
    saveTypographyPrefs(typography);

    if (typography.theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', applyTheme);
      return () => mq.removeEventListener('change', applyTheme);
    }
  }, [typography]);

  useEffect(() => {
    saveUiPrefs(ui);
  }, [ui]);

  useEffect(() => {
    saveLastLocation(location);
  }, [location]);

  // Ctrl+K shortcut for search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Hydrate or migrate localStorage learning state into IndexedDB on startup
  useEffect(() => {
    let cancelled = false;
    const localSnapshot: LearningBackupData = {
      lastLocation: loadLastLocation(),
      typography: loadTypographyPrefs(),
      ui: loadUiPrefs(),
      audio: loadAudioPrefs(),
      bookmarks: loadBookmarks(),
      notes: loadNotes(),
      readSections: loadReadSections(),
      savedVocab: loadSavedVocab(),
      savedSentences: loadSavedSentences(),
      exerciseAttempts: loadExerciseAttempts(),
    };
    hydrateOrMigrateLearningData(localSnapshot).then((hydrated) => {
      if (cancelled || !hydrated) return;
      writeLocalSnapshotToLocalStorage(hydrated);
      const locChanged =
        hydrated.lastLocation.chapterId !== localSnapshot.lastLocation.chapterId ||
        hydrated.lastLocation.anchor !== localSnapshot.lastLocation.anchor;
      if (locChanged) {
        setLocation(hydrated.lastLocation);
        setScrollRequest((prev) => ({ anchor: hydrated.lastLocation.anchor, seq: prev.seq + 1 }));
      }
      setTypography(hydrated.typography);
      setUi(hydrated.ui);
      speech.replacePrefs(hydrated.audio);
      setBookmarks(hydrated.bookmarks);
      setNotes(hydrated.notes);
      setReadSections(hydrated.readSections);
      setSavedVocab(hydrated.savedVocab);
      setSavedSentences(hydrated.savedSentences);
      setExerciseAttempts(hydrated.exerciseAttempts);
    });
    return () => {
      cancelled = true;
    };
    // Run once on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load TOC, compact global search index, Appendix A verbs & unified lexicon on startup
  useEffect(() => {
    let cancelled = false;
    async function boot() {
      try {
        const [tocRes, idxRes, verbsRes, lexRes] = await Promise.all([
          fetch(resolvePublicAssetUrl('local-book-data/toc.json')),
          fetch(resolvePublicAssetUrl('local-book-data/search-index.json')),
          fetch(resolvePublicAssetUrl('local-book-data/verbs.json')),
          fetch(resolvePublicAssetUrl('local-book-data/lexicon.json')),
        ]);
        if (tocRes.ok) {
          const tocData = (await tocRes.json()) as BookToc;
          const idxData = idxRes.ok ? ((await idxRes.json()) as SearchIndexDocument) : { entries: [] };
          const verbsData = verbsRes.ok ? ((await verbsRes.json()) as { verbs: VerbEntry[] }) : { verbs: [] };
          const lexData = lexRes.ok ? ((await lexRes.json()) as { entries: LexiconEntry[] }) : { entries: [] };
          if (cancelled) return;
          setToc(tocData);
          setSearchIndex(idxData);
          setVerbs(verbsData.verbs ?? []);
          setLexicon(lexData.entries ?? []);
          return;
        }
        throw new Error(`Failed to load TOC (${tocRes.status})`);
      } catch (err) {
        const imported = await idbGetImportedBootData();
        if (cancelled) return;
        if (imported.toc) {
          setToc(imported.toc);
          setSearchIndex(imported.searchIndex ?? { entries: [] });
          setVerbs(imported.verbs ?? []);
          setLexicon(imported.lexicon ?? []);
          return;
        }
        setLoadError(err instanceof Error ? err.message : 'Unable to load local book data.');
      }
    }
    boot();
    return () => {
      cancelled = true;
    };
  }, []);

  // Lazy-load active chapter + its structured segments (with IndexedDB offline cache)
  useEffect(() => {
    if (!toc || (loadedChapters[location.chapterId] && loadedSegments[location.chapterId])) return;
    let cancelled = false;
    if (!loadedChapters[location.chapterId]) {
      setLoadingChapterId(location.chapterId);
    }

    const loadChapter = async (): Promise<ChapterDocument> => {
      if (loadedChapters[location.chapterId]) return loadedChapters[location.chapterId];
      try {
        const res = await fetch(resolvePublicAssetUrl(`local-book-data/chapters/${location.chapterId}.json`));
        if (res.ok) {
          const doc = (await res.json()) as ChapterDocument;
          void idbCacheChapter(doc);
          return doc;
        }
      } catch {
        // Fallback cleanly to IndexedDB offline cache below
      }
      const cached = await idbGetCachedChapter(location.chapterId);
      if (cached) return cached;
      throw new Error(`Failed to load chapter ${location.chapterId}`);
    };

    const loadSegs = async (): Promise<ChapterSegmentsDocument | null> => {
      if (loadedSegments[location.chapterId]) return null;
      try {
        const res = await fetch(resolvePublicAssetUrl(`local-book-data/segments/${location.chapterId}.json`));
        if (res.ok) {
          const doc = (await res.json()) as ChapterSegmentsDocument;
          void idbCacheSegments(doc);
          return doc;
        }
      } catch {
        // Fallback cleanly to IndexedDB offline cache below
      }
      return idbGetCachedSegments(location.chapterId);
    };

    Promise.all([loadChapter(), loadSegs()])
      .then(([chData, segDoc]) => {
        if (cancelled) return;
        setLoadedChapters((prev) => ({ ...prev, [chData.id]: chData }));
        if (segDoc) {
          const map: Record<string, GermanSegment> = {};
          for (const s of segDoc.segments) map[s.id] = s;
          setLoadedSegments((prev) => ({ ...prev, [chData.id]: map }));
        }
        setLoadingChapterId((curr) => (curr === location.chapterId ? null : curr));
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadingChapterId(null);
          setLoadError(err instanceof Error ? err.message : 'Unable to load chapter.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [toc, location.chapterId, loadedChapters, loadedSegments]);

  const lexiconMap = useMemo(() => {
    const map = new Map<string, LexiconEntry>();
    for (const entry of lexicon) {
      map.set(entry.german.toLowerCase(), entry);
    }
    return map;
  }, [lexicon]);

  const currentChapter = loadedChapters[location.chapterId] ?? null;

  const currentMeta = useMemo(() => {
    if (!toc) return { bookTitle: '', chapterTitle: '', chapter: null as TocChapter | null };
    for (const b of toc.books) {
      const ch = b.chapters.find((c) => c.id === location.chapterId);
      if (ch) {
        return { bookTitle: b.title, chapterTitle: ch.title, chapter: ch };
      }
    }
    return { bookTitle: toc.bookTitle, chapterTitle: '', chapter: null };
  }, [toc, location.chapterId]);

  const currentSectionTitle = useMemo(() => {
    const sec = currentChapter?.sections.find((s) => s.anchor === location.anchor);
    return sec?.title || currentChapter?.title || currentMeta.chapterTitle;
  }, [currentChapter, location.anchor, currentMeta.chapterTitle]);

  const sectionIndex = useMemo(() => {
    if (!currentChapter || currentChapter.sections.length === 0) return -1;
    return currentChapter.sections.findIndex((s) => s.anchor === location.anchor);
  }, [currentChapter, location.anchor]);

  const sectionProgressText = useMemo(() => {
    if (!currentChapter || currentChapter.sections.length === 0) return '';
    if (sectionIndex < 0) return `Intro · ${currentChapter.sections.length} sections`;
    return `Section ${sectionIndex + 1} of ${currentChapter.sections.length}`;
  }, [currentChapter, sectionIndex]);

  const navigateTo = useCallback(
    (chapterId: string, anchor = 'a1') => {
      if (!toc) return;
      for (const b of toc.books) {
        const ch = b.chapters.find((c) => c.id === chapterId);
        if (ch) {
          if (!ch.available) {
            setPendingUnavailable(ch);
            setMobileMenuOpen(false);
            return;
          }
          setPendingUnavailable(null);
          setLocation({ chapterId, anchor });
          setScrollRequest((prev) => ({ anchor, seq: prev.seq + 1 }));
          setMobileMenuOpen(false);
          if (typeof window !== 'undefined' && window.innerWidth < 768) {
            setContextualSelection(null);
            setVocabOpen(false);
            setNotesOpen(false);
          }
          return;
        }
      }
    },
    [toc],
  );

  // Previous and Next section/chapter navigation across available sample chapters
  const { prevTarget, nextTarget } = useMemo(() => {
    if (!toc || !currentChapter) return { prevTarget: null, nextTarget: null };

    const availableChapters: TocChapter[] = [];
    for (const b of toc.books) {
      for (const ch of b.chapters) {
        if (ch.available) availableChapters.push(ch);
      }
    }
    const chPos = availableChapters.findIndex((c) => c.id === currentChapter.id);
    const sections = currentChapter.sections;
    const secPos = sectionIndex >= 0 ? sectionIndex : 0;

    let prev: { label: string; onClick: () => void } | null = null;
    if (sections.length > 0 && secPos > 0) {
      const targetSec = sections[secPos - 1];
      prev = {
        label: `Prev: ${targetSec.title}`,
        onClick: () => navigateTo(currentChapter.id, targetSec.anchor),
      };
    } else if (chPos > 0) {
      const prevCh = availableChapters[chPos - 1];
      const lastAnchor = prevCh.sections[prevCh.sections.length - 1]?.anchor ?? 'a1';
      prev = {
        label: `Prev Chapter: ${prevCh.title}`,
        onClick: () => navigateTo(prevCh.id, lastAnchor),
      };
    }

    let next: { label: string; onClick: () => void } | null = null;
    if (sections.length > 0 && secPos < sections.length - 1) {
      const targetSec = sections[secPos + 1];
      next = {
        label: `Next: ${targetSec.title}`,
        onClick: () => navigateTo(currentChapter.id, targetSec.anchor),
      };
    } else if (chPos >= 0 && chPos < availableChapters.length - 1) {
      const nextCh = availableChapters[chPos + 1];
      next = {
        label: `Next Chapter: ${nextCh.title}`,
        onClick: () => navigateTo(nextCh.id, 'a1'),
      };
    }

    return { prevTarget: prev, nextTarget: next };
  }, [toc, currentChapter, sectionIndex, navigateTo]);

  const currentSectionKey = `${location.chapterId}#${location.anchor}`;
  const isBookmarked = bookmarks.some((b) => b.id === currentSectionKey);
  const isSectionRead = !!readSections[currentSectionKey];

  const handleToggleBookmark = () => {
    const next = isBookmarked
      ? bookmarks.filter((b) => b.id !== currentSectionKey)
      : [
          {
            id: currentSectionKey,
            chapterId: location.chapterId,
            anchor: location.anchor,
            chapterTitle: currentMeta.chapterTitle,
            sectionTitle: currentSectionTitle,
            createdAt: new Date().toISOString(),
          },
          ...bookmarks,
        ];
    setBookmarks(next);
    saveBookmarks(next);
  };

  const handleToggleSectionRead = () => {
    const next = { ...readSections, [currentSectionKey]: !isSectionRead };
    setReadSections(next);
    saveReadSections(next);
  };

  const handleSaveNote = (content: string) => {
    const existingIdx = notes.findIndex(
      (n) => n.chapterId === location.chapterId && n.anchor === location.anchor,
    );
    let next: NoteRecord[];
    if (!content) {
      next = existingIdx >= 0 ? notes.filter((_, i) => i !== existingIdx) : notes;
    } else if (existingIdx >= 0) {
      next = notes.map((n, i) =>
        i === existingIdx ? { ...n, content, updatedAt: new Date().toISOString() } : n,
      );
    } else {
      next = [
        {
          id: `${currentSectionKey}-${Date.now()}`,
          chapterId: location.chapterId,
          anchor: location.anchor,
          sectionTitle: currentSectionTitle,
          content,
          updatedAt: new Date().toISOString(),
        },
        ...notes,
      ];
    }
    setNotes(next);
    saveNotes(next);
  };

  const handleDeleteNote = (id: string) => {
    const next = notes.filter((n) => n.id !== id);
    setNotes(next);
    saveNotes(next);
  };

  const handleSelectSegment = useCallback(
    (segId: string) => {
      const seg = loadedSegments[location.chapterId]?.[segId];
      if (!seg) return;
      setNotesOpen(false);
      setVocabOpen(false);
      setContextualSelection({ kind: 'segment', segment: seg });
    },
    [loadedSegments, location.chapterId],
  );

  const handleSelectWord = useCallback(
    (word: string, sourceSentence?: string, fromExplicitSelection = true) => {
      const result = lookupWordLocally(word, lexiconMap, verbs);
      const isEnglishOverlap = new Set(['in', 'an', 'so', 'war', 'hat', 'was', 'die', 'man', 'mit', 'on', 'or', 'no']).has(
        result.word.toLowerCase(),
      );
      if (!fromExplicitSelection) {
        const hasGermanChars = /[äöüßÄÖÜ]/.test(result.word);
        const isKnownNonOverlap =
          (result.entry !== null || result.verb !== null || result.tokenInfo.provenance === 'grammar_core') &&
          !isEnglishOverlap;
        if (!hasGermanChars && !isKnownNonOverlap) {
          return;
        }
      }
      setNotesOpen(false);
      setVocabOpen(false);
      setContextualSelection({ kind: 'word', ...result, sourceSentence });
    },
    [lexiconMap, verbs],
  );

  const chapterExercises = useMemo(
    () => EXERCISES.filter((ex) => ex.chapterId === location.chapterId),
    [location.chapterId],
  );

  const chapterHasReadSection = useMemo(
    () =>
      Object.entries(readSections).some(
        ([k, read]) => read && k.startsWith(`${location.chapterId}#`),
      ),
    [readSections, location.chapterId],
  );

  const chapterMasteryStatus = useMemo(
    () =>
      computeChapterMasteryStatus(
        chapterExercises,
        exerciseAttempts,
        chapterHasReadSection,
      ),
    [chapterExercises, exerciseAttempts, chapterHasReadSection],
  );

  const handleSaveWord = useCallback(
    (selection: Extract<ContextualSelection, { kind: 'word' }>) => {
      const german = selection.entry?.german ?? selection.word;
      const existing = savedVocab.find(
        (v) => v.german.toLowerCase() === german.toLowerCase(),
      );
      let next: SavedVocabItem[];
      if (existing) {
        next = savedVocab.filter((v) => v.id !== existing.id);
      } else {
        const english =
          selection.tokenInfo.meaning ??
          selection.entry?.english ??
          selection.verb?.english ??
          'Meaning not yet recorded (needs review)';
        const item: SavedVocabItem = {
          id: `word-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          german,
          english,
          article: selection.entry?.article ?? selection.tokenInfo.article ?? null,
          gender: selection.entry?.gender ?? selection.tokenInfo.gender ?? null,
          plural: selection.entry?.plural ?? null,
          pos: selection.tokenInfo.pos || selection.entry?.pos || 'word',
          exampleSentence: selection.sourceSentence ?? null,
          exampleTranslation: null,
          phonetic: selection.entry?.phonetic ?? null,
          sourceChapterId: location.chapterId,
          sourceSectionAnchor: location.anchor,
          sourceLabel: currentSectionTitle || currentMeta.chapterTitle,
          notes: '',
          createdAt: new Date().toISOString(),
          srs: createInitialSrsState(),
        };
        next = [item, ...savedVocab];
      }
      setSavedVocab(next);
      saveSavedVocab(next);
    },
    [savedVocab, location.chapterId, location.anchor, currentSectionTitle, currentMeta.chapterTitle],
  );

  const handleSaveSentence = useCallback(
    (segment: GermanSegment) => {
      const existing = savedSentences.find((s) => s.german === segment.german);
      let next: SavedSentenceItem[];
      if (existing) {
        next = savedSentences.filter((s) => s.id !== existing.id);
      } else {
        const sectionTitleForSegment =
          currentChapter?.sections.find((s) => s.anchor === segment.sectionAnchor)?.title ||
          currentSectionTitle ||
          currentMeta.chapterTitle ||
          segment.sourceLocation;
        const item: SavedSentenceItem = {
          id: `sent-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          german: segment.german,
          english:
            segment.textbookTranslation ??
            segment.appTranslation ??
            'No stored translation (needs review)',
          wordBreakdown: segment.wordBreakdown,
          grammarRefs: segment.grammarRefs,
          structurePattern: segment.structurePattern,
          sourceChapterId: segment.chapterId || location.chapterId,
          sourceSectionAnchor: segment.sectionAnchor || location.anchor,
          sourceLabel: sectionTitleForSegment,
          createdAt: new Date().toISOString(),
          srs: createInitialSrsState(),
        };
        next = [item, ...savedSentences];
      }
      setSavedSentences(next);
      saveSavedSentences(next);
    },
    [savedSentences, currentChapter, currentMeta.chapterTitle, location.chapterId, location.anchor, currentSectionTitle],
  );

  const handleRecordExerciseAttempt = useCallback(
    (exercise: ExerciseItem, isCorrect: boolean) => {
      setExerciseAttempts((prev) => {
        const existing = prev[exercise.id];
        const next: Record<string, ExerciseAttemptRecord> = {
          ...prev,
          [exercise.id]: {
            exerciseId: exercise.id,
            chapterId: exercise.chapterId,
            attempts: (existing?.attempts ?? 0) + 1,
            correctCount: (existing?.correctCount ?? 0) + (isCorrect ? 1 : 0),
            lastCorrect: isCorrect,
            lastAnsweredAt: new Date().toISOString(),
          },
        };
        saveExerciseAttempts(next);
        return next;
      });
    },
    [],
  );

  const handleUpdateVocabNote = useCallback((id: string, note: string) => {
    setSavedVocab((prev) => {
      const next = prev.map((v) => (v.id === id ? { ...v, notes: note } : v));
      saveSavedVocab(next);
      return next;
    });
  }, []);

  const handleDeleteVocab = useCallback((id: string) => {
    setSavedVocab((prev) => {
      const next = prev.filter((v) => v.id !== id);
      saveSavedVocab(next);
      return next;
    });
  }, []);

  const handleDeleteSentence = useCallback((id: string) => {
    setSavedSentences((prev) => {
      const next = prev.filter((s) => s.id !== id);
      saveSavedSentences(next);
      return next;
    });
  }, []);

  const handleReviewVocab = useCallback(
    (id: string, outcome: 'again' | 'good' | 'easy') => {
      setSavedVocab((prev) => {
        const next = prev.map((v) =>
          v.id === id ? { ...v, srs: advanceSrsState(v.srs, outcome) } : v,
        );
        saveSavedVocab(next);
        return next;
      });
    },
    [],
  );

  const handleReviewSentence = useCallback(
    (id: string, outcome: 'again' | 'good' | 'easy') => {
      setSavedSentences((prev) => {
        const next = prev.map((s) =>
          s.id === id ? { ...s, srs: advanceSrsState(s.srs, outcome) } : s,
        );
        saveSavedSentences(next);
        return next;
      });
    },
    [],
  );

  const currentBackupData = useMemo<LearningBackupData>(
    () => ({
      lastLocation: location,
      typography,
      ui,
      audio: speech.prefs,
      bookmarks,
      notes,
      readSections,
      savedVocab,
      savedSentences,
      exerciseAttempts,
    }),
    [
      location,
      typography,
      ui,
      speech.prefs,
      bookmarks,
      notes,
      readSections,
      savedVocab,
      savedSentences,
      exerciseAttempts,
    ],
  );

  const handleRestoreBackup = useCallback(
    (backup: LearningBackupV1, mode: BackupImportMode) => {
      const next =
        mode === 'merge'
          ? mergeLearningData(currentBackupData, backup.data)
          : backup.data;
      writeLocalSnapshotToLocalStorage(next);
      void persistFullLearningData(next);
      setBookmarks(next.bookmarks);
      setNotes(next.notes);
      setReadSections(next.readSections);
      setSavedVocab(next.savedVocab);
      setSavedSentences(next.savedSentences);
      setExerciseAttempts(next.exerciseAttempts);
      if (mode === 'replace') {
        setTypography(next.typography);
        setUi(next.ui);
        speech.replacePrefs(next.audio);
        setLocation(next.lastLocation);
        setScrollRequest((prev) => ({
          anchor: next.lastLocation.anchor,
          seq: prev.seq + 1,
        }));
      }
    },
    [currentBackupData, speech],
  );

  const handleImportedBookBundle = useCallback((bundle: ImportedBookBundle) => {
    setToc(bundle.toc);
    if (bundle.searchIndex) setSearchIndex(bundle.searchIndex);
    if (bundle.verbs) setVerbs(bundle.verbs);
    if (bundle.lexicon) setLexicon(bundle.lexicon);
    if (Array.isArray(bundle.chapters)) {
      const chMap: Record<string, ChapterDocument> = {};
      for (const c of bundle.chapters) chMap[c.id] = c;
      setLoadedChapters((prev) => ({ ...prev, ...chMap }));
    }
    if (Array.isArray(bundle.segments)) {
      const segMapByCh: Record<string, Record<string, GermanSegment>> = {};
      for (const doc of bundle.segments) {
        const inner: Record<string, GermanSegment> = {};
        for (const s of doc.segments) inner[s.id] = s;
        segMapByCh[doc.chapterId] = inner;
      }
      setLoadedSegments((prev) => ({ ...prev, ...segMapByCh }));
    }
    setLoadError(null);
  }, []);

  if (loadError) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div
          className="max-w-md rounded-xl border p-6"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <h1 className="text-base font-bold">Could not load local textbook data</h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
            {loadError}. Run <code>npm run extract:sample</code> to prepare local sample chapters.
          </p>
        </div>
      </div>
    );
  }

  if (!toc || (!currentChapter && loadingChapterId === null && !loadedChapters[location.chapterId])) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
        <BookOpen className="h-4 w-4 animate-pulse" />
        <span>Loading textbook reader...</span>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden" style={{ backgroundColor: 'var(--bg-canvas)' }}>
      {!ui.distractionFree && (
        <Sidebar
          toc={toc}
          activeChapterId={location.chapterId}
          activeAnchor={location.anchor}
          readSections={readSections}
          desktopOpen={ui.sidebarOpen}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onCollapseDesktop={() => setUi((prev) => ({ ...prev, sidebarOpen: false }))}
          onSelectLocation={(ch, anchor) => navigateTo(ch.id, anchor)}
        />
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          bookTitle={currentMeta.bookTitle}
          chapterTitle={currentMeta.chapterTitle || currentChapter?.title || ''}
          sectionProgressText={sectionProgressText}
          sidebarOpen={ui.sidebarOpen}
          distractionFree={ui.distractionFree}
          isBookmarked={isBookmarked}
          typographyOpen={typographyOpen}
          notesOpen={notesOpen}
          vocabOpen={vocabOpen}
          vocabCount={savedVocab.length + savedSentences.length}
          backupOpen={backupOpen}
          referenceOpen={referenceState.open}
          audioOpen={audioOpen}
          audioRate={speech.prefs.rate}
          hasGermanVoice={speech.germanVoices.length > 0}
          onToggleSidebar={() => {
            if (window.innerWidth < 1024) {
              setMobileMenuOpen((v) => !v);
            } else {
              setUi((prev) => ({ ...prev, sidebarOpen: !prev.sidebarOpen }));
            }
          }}
          onOpenSearch={() => setSearchOpen(true)}
          onToggleReference={() =>
            setReferenceState((prev) => ({ ...prev, open: !prev.open }))
          }
          onToggleAudio={() => setAudioOpen((v) => !v)}
          onToggleBookmark={handleToggleBookmark}
          onToggleNotes={() => {
            setContextualSelection(null);
            setVocabOpen(false);
            setNotesOpen((v) => !v);
          }}
          onToggleVocab={() => {
            setContextualSelection(null);
            setNotesOpen(false);
            setVocabOpen((v) => !v);
          }}
          onToggleBackup={() => setBackupOpen((v) => !v)}
          onToggleTypography={() => setTypographyOpen((v) => !v)}
          onToggleDistractionFree={() =>
            setUi((prev) => ({ ...prev, distractionFree: !prev.distractionFree }))
          }
        />

        {pendingUnavailable && (
          <div
            role="status"
            className="app-ui-chrome flex items-center justify-between gap-3 border-b px-4 py-2 text-xs"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <span>
              <strong>{pendingUnavailable.title}</strong> is mapped in the table of contents and scheduled for full extraction in Phase 3/8. Loaded Phase 2 sample chapters: Introduction, Book I (Ch 1 &amp; 3), Book III (Ch 1 &amp; 2).
            </span>
            <button
              type="button"
              onClick={() => setPendingUnavailable(null)}
              className="shrink-0 font-semibold underline"
              style={{ color: 'var(--accent)' }}
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="flex min-h-0 flex-1">
          {currentChapter ? (
            <ChapterReader
              chapter={currentChapter}
              scrollRequest={scrollRequest}
              activeSegmentId={
                contextualSelection?.kind === 'segment' ? contextualSelection.segment.id : null
              }
              speakingSegmentId={speech.activeSegmentId}
              isSectionRead={isSectionRead}
              prevTarget={prevTarget}
              nextTarget={nextTarget}
              practiceSlot={
                chapterExercises.length > 0 ? (
                  <SectionPractice
                    chapterTitle={currentMeta.chapterTitle || currentChapter.title}
                    exercises={chapterExercises}
                    attemptsMap={exerciseAttempts}
                    masteryStatus={chapterMasteryStatus}
                    speech={speech}
                    onRecordAttempt={handleRecordExerciseAttempt}
                    onOpenGrammarTopic={(topicId) =>
                      setReferenceState({ open: true, tab: 'grammar', topicId })
                    }
                  />
                ) : null
              }
              onActiveAnchorChange={(anchor) =>
                setLocation((prev) => (prev.anchor === anchor ? prev : { ...prev, anchor }))
              }
              onToggleSectionRead={handleToggleSectionRead}
              onNavigateInternal={(chId, anchor) => navigateTo(chId, anchor)}
              onSelectSegment={handleSelectSegment}
              onSelectWord={handleSelectWord}
              onPlayDialogue={(items, rateOverride) => speech.speakSequence(items, rateOverride)}
            />
          ) : (
            <main className="flex flex-1 items-center justify-center gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
              <BookOpen className="h-4 w-4 animate-pulse" />
              <span>Loading chapter...</span>
            </main>
          )}

          {contextualSelection && (
            <ContextualPanel
              selection={contextualSelection}
              speech={speech}
              isSavedWord={(g) =>
                savedVocab.some((v) => v.german.toLowerCase() === g.toLowerCase())
              }
              isSavedSentence={(g) => savedSentences.some((s) => s.german === g)}
              onSaveWord={handleSaveWord}
              onSaveSentence={handleSaveSentence}
              onSelectWord={(w, sent) => handleSelectWord(w, sent, true)}
              onOpenGrammarTopic={(topicId) =>
                setReferenceState({ open: true, tab: 'grammar', topicId })
              }
              onJumpToLocation={(chId, anchor) => navigateTo(chId, anchor)}
              onClose={() => setContextualSelection(null)}
            />
          )}

          {notesOpen && !contextualSelection && !vocabOpen && (
            <NotesDrawer
              key={currentSectionKey}
              chapterId={location.chapterId}
              anchor={location.anchor}
              sectionTitle={currentSectionTitle}
              bookmarks={bookmarks}
              notes={notes}
              onSaveNote={handleSaveNote}
              onDeleteNote={handleDeleteNote}
              onRemoveBookmark={(id) => {
                const next = bookmarks.filter((b) => b.id !== id);
                setBookmarks(next);
                saveBookmarks(next);
              }}
              onJumpTo={(chId, anchor) => navigateTo(chId, anchor)}
              onClose={() => setNotesOpen(false)}
            />
          )}

          {vocabOpen && !contextualSelection && !notesOpen && (
            <VocabularyDrawer
              vocab={savedVocab}
              sentences={savedSentences}
              speech={speech}
              onUpdateVocabNote={handleUpdateVocabNote}
              onDeleteVocab={handleDeleteVocab}
              onDeleteSentence={handleDeleteSentence}
              onReviewVocab={handleReviewVocab}
              onReviewSentence={handleReviewSentence}
              onJumpToSource={(chId, anchor) => navigateTo(chId, anchor)}
              onClose={() => setVocabOpen(false)}
            />
          )}
        </div>

        <AudioMiniBar speech={speech} />
      </div>

      {typographyOpen && (
        <TypographyPopover
          prefs={typography}
          onChange={setTypography}
          onClose={() => setTypographyOpen(false)}
        />
      )}

      {audioOpen && (
        <AudioPopover speech={speech} onClose={() => setAudioOpen(false)} />
      )}

      {searchOpen && (
        <SearchModal
          toc={toc}
          searchIndex={searchIndex}
          onSelect={(chId, anchor) => navigateTo(chId, anchor)}
          onClose={() => setSearchOpen(false)}
        />
      )}

      {referenceState.open && (
        <ReferenceDrawer
          initialTab={referenceState.tab}
          initialTopicId={referenceState.topicId}
          verbs={verbs}
          lexicon={lexicon}
          speech={speech}
          onJumpToTextbook={(chId, anchor) => navigateTo(chId, anchor)}
          onClose={() => setReferenceState((prev) => ({ ...prev, open: false }))}
        />
      )}

      {backupOpen && (
        <DataBackupModal
          currentData={currentBackupData}
          onRestoreBackup={handleRestoreBackup}
          onImportedBookBundle={handleImportedBookBundle}
          onClose={() => setBackupOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
