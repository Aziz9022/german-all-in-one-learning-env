import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Circle } from 'lucide-react';
import type { ChapterDocument, TocSection } from '../types/book';
import { sanitizeChapterHtml } from '../utils/sanitize';

interface ChapterReaderProps {
  chapter: ChapterDocument;
  scrollRequest: { anchor: string; seq: number };
  activeSegmentId?: string | null;
  isSectionRead: boolean;
  prevTarget: { label: string; onClick: () => void } | null;
  nextTarget: { label: string; onClick: () => void } | null;
  onActiveAnchorChange: (anchor: string) => void;
  onToggleSectionRead: () => void;
  onNavigateInternal: (chapterId: string, anchor: string) => void;
  onSelectSegment: (segId: string) => void;
  onSelectWord: (word: string, sourceSentence?: string, fromExplicitSelection?: boolean) => void;
}

export function ChapterReader({
  chapter,
  scrollRequest,
  activeSegmentId,
  isSectionRead,
  prevTarget,
  nextTarget,
  onActiveAnchorChange,
  onToggleSectionRead,
  onNavigateInternal,
  onSelectSegment,
  onSelectWord,
}: ChapterReaderProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const suppressObserverUntilRef = useRef(0);
  const prevChapterIdRef = useRef<string | null>(null);
  const onActiveAnchorChangeRef = useRef(onActiveAnchorChange);
  onActiveAnchorChangeRef.current = onActiveAnchorChange;

  const sanitizedHtml = useMemo(() => sanitizeChapterHtml(chapter.html), [chapter.html]);

  // Scroll cleanly on chapter load or explicit navigation request
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isChapterSwitch = prevChapterIdRef.current !== chapter.id;
    prevChapterIdRef.current = chapter.id;
    suppressObserverUntilRef.current = Date.now() + 900;

    const performScroll = () => {
      const anchor = scrollRequest.anchor;
      if (!anchor || anchor === 'a1') {
        container.scrollTo({ top: 0, behavior: isChapterSwitch ? 'auto' : 'smooth' });
        return;
      }
      const target = contentRef.current?.querySelector<HTMLElement>(`#${CSS.escape(anchor)}`);
      if (target) {
        const containerRect = container.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();
        const targetTop = targetRect.top - containerRect.top + container.scrollTop - 16;
        container.scrollTo({
          top: Math.max(0, targetTop),
          behavior: isChapterSwitch ? 'auto' : 'smooth',
        });
      }
    };

    performScroll();
    const rafId = requestAnimationFrame(performScroll);
    return () => cancelAnimationFrame(rafId);
  }, [chapter.id, scrollRequest.anchor, scrollRequest.seq]);

  // Track visible section while scrolling
  useEffect(() => {
    const root = containerRef.current;
    const content = contentRef.current;
    if (!root || !content) return;

    const anchors = new Set(chapter.sections.map((s: TocSection) => s.anchor));
    const headings = Array.from(content.querySelectorAll<HTMLElement>('[id]')).filter((el) =>
      anchors.has(el.id),
    );
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < suppressObserverUntilRef.current) return;
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          onActiveAnchorChangeRef.current(visible[0].target.id);
        }
      },
      { root, rootMargin: '-10% 0px -75% 0px', threshold: 0 },
    );

    for (const h of headings) observer.observe(h);
    return () => observer.disconnect();
  }, [chapter.id, chapter.sections]);

  // Highlight active inspected segment in the DOM
  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    content.querySelectorAll('[data-seg-active="true"]').forEach((el) => {
      el.removeAttribute('data-seg-active');
    });
    if (activeSegmentId) {
      const target = content.querySelector(`[data-seg-id="${CSS.escape(activeSegmentId)}"]`);
      target?.setAttribute('data-seg-active', 'true');
    }
  }, [chapter.id, activeSegmentId]);

  const handleContentClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const targetEl = e.target as HTMLElement;
    const link = targetEl.closest('a');
    if (link) {
      const targetChapter = link.getAttribute('data-book-chapter');
      if (targetChapter) {
        e.preventDefault();
        const targetAnchor = link.getAttribute('data-book-anchor') || 'a1';
        onNavigateInternal(targetChapter, targetAnchor);
      }
      return;
    }

    // 1. Check if user selected a specific word or phrase via text selection
    const sel = window.getSelection();
    const selectedText = sel?.toString().trim() ?? '';
    if (selectedText && selectedText.length >= 2 && selectedText.length <= 60 && !selectedText.includes('\n')) {
      const parentBlock = targetEl.closest('p, td');
      onSelectWord(selectedText, parentBlock?.textContent?.trim(), true);
      return;
    }

    // 2. Check if user clicked a tagged German segment
    const segEl = targetEl.closest<HTMLElement>('[data-seg-id]');
    if (segEl) {
      const segId = segEl.getAttribute('data-seg-id');
      if (segId) {
        onSelectSegment(segId);
        return;
      }
    }

    // 3. Fallback: resolve German word under cursor via caretRangeFromPoint
    if (typeof document.caretRangeFromPoint === 'function') {
      const range = document.caretRangeFromPoint(e.clientX, e.clientY);
      if (range && range.startContainer.nodeType === Node.TEXT_NODE) {
        const text = range.startContainer.textContent ?? '';
        let start = range.startOffset;
        let end = range.startOffset;
        const isWordChar = (ch: string) => /[A-Za-zÄÖÜäöüß\-]/.test(ch);
        while (start > 0 && isWordChar(text[start - 1])) start--;
        while (end < text.length && isWordChar(text[end])) end++;
        const clickedWord = text.slice(start, end).trim();
        if (clickedWord.length >= 2) {
          const parentBlock = targetEl.closest('p, td');
          onSelectWord(clickedWord, parentBlock?.textContent?.trim(), false);
        }
      }
    }
  };

  return (
    <main
      ref={containerRef}
      className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-6 sm:px-8 lg:px-12"
      style={{ backgroundColor: 'var(--bg-canvas)' }}
    >
      <article
        ref={contentRef}
        onClick={handleContentClick}
        className="reader-content rounded-xl border px-5 py-7 shadow-xs sm:px-10 sm:py-10"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
        dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
      />

      {/* Restrained Section / Chapter Footer */}
      <nav
        aria-label="Section navigation"
        className="app-ui-chrome mx-auto mt-6 mb-10 flex flex-wrap items-center justify-between gap-3 border-t pt-4"
        style={{
          maxWidth: 'var(--reader-max-width)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex-1 min-w-[140px]">
          {prevTarget && (
            <button
              type="button"
              onClick={prevTarget.onClick}
              className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors hover:opacity-85"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
              <span className="line-clamp-1">{prevTarget.label}</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleSectionRead}
          aria-pressed={isSectionRead}
          className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors"
          style={{
            borderColor: isSectionRead ? 'var(--accent)' : 'var(--border-subtle)',
            backgroundColor: isSectionRead ? 'var(--accent-soft)' : 'var(--bg-surface)',
            color: isSectionRead ? 'var(--accent)' : 'var(--text-secondary)',
          }}
        >
          {isSectionRead ? (
            <CheckCircle2 className="h-3.5 w-3.5" />
          ) : (
            <Circle className="h-3.5 w-3.5" />
          )}
          {isSectionRead ? 'Section Read' : 'Mark Section Read'}
        </button>

        <div className="flex flex-1 min-w-[140px] justify-end">
          {nextTarget && (
            <button
              type="button"
              onClick={nextTarget.onClick}
              className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-right text-xs font-medium transition-colors hover:opacity-85"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <span className="line-clamp-1">{nextTarget.label}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </button>
          )}
        </div>
      </nav>
    </main>
  );
}
