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
  id: string; // `${chapterId}#${anchor}`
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
