import { useEffect, useRef } from 'react';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { Highlight } from '../types/highlight';
import type { RefObject } from 'react';

interface HighlightNavigationParams {
  articleId: number;
  highlightId?: number;
  contentRef: RefObject<HTMLDivElement | null>;
  highlights: Highlight[];
  isHighlightQuerySettled: boolean;
  restoreSavedPosition: () => void;
}

export const useHighlightNavigation = ({
  articleId,
  highlightId,
  contentRef,
  highlights,
  isHighlightQuerySettled,
  restoreSavedPosition,
}: HighlightNavigationParams) => {
  const completed = useRef<string | null>(null);
  useEffect(() => {
    const destination =
      highlightId === undefined ? null : `${articleId}/${highlightId}`;
    if (completed.current === destination) return;
    completed.current = null;
    if (!destination) return;

    const listeners = new AbortController();
    const options = { passive: true, signal: listeners.signal };
    const cancelNavigation = () => {
      completed.current = destination;
      listeners.abort();
    };
    window.addEventListener('wheel', cancelNavigation, options);
    window.addEventListener('touchmove', cancelNavigation, options);
    window.addEventListener(
      'keydown',
      (event) => {
        if (
          [
            'ArrowUp',
            'ArrowDown',
            'PageUp',
            'PageDown',
            'Home',
            'End',
            ' ',
          ].includes(event.key)
        ) {
          cancelNavigation();
        }
      },
      options,
    );
    window.addEventListener(
      'pointerdown',
      (event) => {
        if (event.clientX >= document.documentElement.clientWidth)
          cancelNavigation();
      },
      options,
    );

    const frame = requestAnimationFrame(() => {
      if (listeners.signal.aborted) return;
      const marks = contentRef.current?.querySelectorAll(
        `mark[data-highlight-id="${highlightId}"]`,
      );
      if (marks?.[0]) {
        marks[0].scrollIntoView({ block: 'center', behavior: 'instant' });
        trackPostHogEvent('memo_target_viewed', {
          article_id: articleId,
          highlight_id: highlightId,
        });
        marks.forEach((mark) =>
          mark.animate(
            [
              { outline: '2px solid currentColor' },
              { outline: '2px solid transparent' },
            ],
            1200,
          ),
        );
      } else if (isHighlightQuerySettled) {
        trackPostHogEvent('action_failed', {
          action: 'memo_target_viewed',
          highlight_id: highlightId,
          error_type: 'unavailable',
        });
        restoreSavedPosition();
      } else {
        return;
      }
      cancelNavigation();
    });
    return () => {
      cancelAnimationFrame(frame);
      listeners.abort();
    };
  }, [
    articleId,
    highlightId,
    contentRef,
    highlights,
    isHighlightQuerySettled,
    restoreSavedPosition,
  ]);
};
