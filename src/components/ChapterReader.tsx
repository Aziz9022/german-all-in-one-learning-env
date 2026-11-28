import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Circle } from 'lucide-react';
import type { ChapterDocument, SpeechQueueItem, SpeechRate, TocSection } from '../types/book';
import { sanitizeChapterHtml } from '../utils/sanitize';

interface ChapterReaderProps {
  chapter: ChapterDocument;
  scrollRequest: { anchor: string; seq: number };
  activeSegmentId?: string | null;
  speakingSegmentId?: string | null;
  isSectionRead: boolean;
  prevTarget: { label: string; onClick: () => void } | null;
  nextTarget: { label: string; onClick: () => void } | null;
  practiceSlot?: ReactNode;
  onActiveAnchorChange: (anchor: string) => void;
  onToggleSectionRead: () => void;
  onNavigateInternal: (chapterId: string, anchor: string) => void;
  onSelectSegment: (segId: string) => void;
  onSelectWord: (word: string, sourceSentence?: string, fromExplicitSelection?: boolean) => void;
  onPlayDialogue: (items: SpeechQueueItem[], rateOverride?: SpeechRate) => void;
}

export function ChapterReader({
  chapter,
  scrollRequest,
  activeSegmentId,
  speakingSegmentId,
  isSectionRead,
  prevTarget,
  nextTarget,
  practiceSlot,
  onActiveAnchorChange,
  onToggleSectionRead,
  onNavigateInternal,
  onSelectSegment,
  onSelectWord,
  onPlayDialogue,
}: ChapterReaderProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const dialogueMapRef = useRef<Map<string, SpeechQueueItem[]>>(new Map());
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

  // Highlight active inspected & spoken segments in the DOM
  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    content.querySelectorAll('[data-seg-active="true"]').forEach((el) => {
      el.removeAttribute('data-seg-active');
    });
    content.querySelectorAll('[data-seg-speaking="true"]').forEach((el) => {
      el.removeAttribute('data-seg-speaking');
    });
    if (activeSegmentId) {
      const target = content.querySelector(`[data-seg-id="${CSS.escape(activeSegmentId)}"]`);
      target?.setAttribute('data-seg-active', 'true');
    }
    if (speakingSegmentId) {
      const spTarget = content.querySelector(`[data-seg-id="${CSS.escape(speakingSegmentId)}"]`);
      spTarget?.setAttribute('data-seg-speaking', 'true');
    }
  }, [chapter.id, activeSegmentId, speakingSegmentId]);

  // Inject clean inline "Play Dialogue" bars on Talkin' the Talk blocks
  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;

    content.querySelectorAll('.dialogue-audio-bar').forEach((el) => el.remove());
    const map = new Map<string, SpeechQueueItem[]>();

    const heads = Array.from(content.querySelectorAll<HTMLElement>('.talkin-the-talk-head'));
    heads.forEach((head, idx) => {
      const items: SpeechQueueItem[] = [];
      let cursor = head.nextElementSibling;
      let lastSpeaker = '';

      while (cursor && !cursor.classList.contains('talkin-the-talk-last-rule') && !cursor.classList.contains('talkin-the-talk-head')) {
        if (cursor.classList.contains('talkin-the-talk-normal')) {
          const segId = cursor.getAttribute('data-seg-id');
          if (segId) {
            const txt = cursor.textContent?.trim() ?? '';
            if (txt) {
              items.push({ text: txt, segId, speaker: lastSpeaker || undefined });
            }
          } else {
            const rawSpeaker = cursor.textContent?.trim() ?? '';
            if (rawSpeaker.endsWith(':')) {
              lastSpeaker = rawSpeaker.slice(0, -1).trim();
            }
          }
        }
        cursor = cursor.nextElementSibling;
      }

      if (items.length === 0) return;
      const key = `dlg-${idx}`;
      map.set(key, items);

      const bar = document.createElement('div');
      bar.className = 'dialogue-audio-bar app-ui-chrome';
      bar.innerHTML = `
        <button type="button" class="dialogue-audio-btn" data-dialogue-key="${key}" data-dialogue-rate="1">▶ Listen to Dialogue</button>
        <button type="button" class="dialogue-audio-btn" data-dialogue-key="${key}" data-dialogue-rate="0.75">Slow (0.75x)</button>
        <span class="dialogue-audio-note">Synthetic browser speech (${items.length} lines)</span>
      `;
      head.insertAdjacentElement('afterend', bar);
    });

    dialogueMapRef.current = map;
  }, [chapter.id, sanitizedHtml]);

  const handleContentClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const targetEl = e.target as HTMLElement;

    const dlgBtn = targetEl.closest<HTMLElement>('[data-dialogue-key]');
    if (dlgBtn) {
      e.preventDefault();
      const key = dlgBtn.getAttribute('data-dialogue-key') ?? '';
      const rateAttr = Number(dlgBtn.getAttribute('data-dialogue-rate') || '1') as SpeechRate;
      const items = dialogueMapRef.current.get(key);
      if (items && items.length > 0) {
        onPlayDialogue(items, rateAttr === 0.75 ? 0.75 : undefined);
      }
      return;
    }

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

      {practiceSlot}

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
