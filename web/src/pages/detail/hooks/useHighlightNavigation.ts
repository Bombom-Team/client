import { useEffect, useRef } from 'react';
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

    const frame = requestAnimationFrame(() => {
      const marks = contentRef.current?.querySelectorAll(
        `mark[data-highlight-id="${highlightId}"]`,
      );
      if (marks?.[0]) {
        marks[0].scrollIntoView({ block: 'center', behavior: 'instant' });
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
        restoreSavedPosition();
      } else {
        return;
      }
      completed.current = destination;
    });
    return () => cancelAnimationFrame(frame);
  }, [
    articleId,
    highlightId,
    contentRef,
    highlights,
    isHighlightQuerySettled,
    restoreSavedPosition,
  ]);
};
