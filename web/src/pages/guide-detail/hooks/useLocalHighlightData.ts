import { useCallback } from 'react';
import {
  addHighlightToDOM,
  removeHighlightFromDOM,
} from '../../detail/utils/highlight';
import { useLocalStorageState } from '@/hooks/useLocalStorageState';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { Highlight } from '../../detail/types/highlight';
import type { MemoSaveCallback } from '@/libs/posthog/memoEdit';
import type { RefObject } from 'react';

type StorageKey = `guide-highlight-${string}`;

interface UseLocalHighlightDataParams {
  articleId: number;
  contentRef: RefObject<HTMLDivElement | null>;
}

export const useLocalHighlightData = ({
  articleId,
  contentRef,
}: UseLocalHighlightDataParams) => {
  const storageKey: StorageKey = `guide-highlight-${articleId}`;
  const [highlights, setHighlights] =
    useLocalStorageState<Highlight[]>(storageKey);

  const addHighlight = useCallback(
    (
      highlight: Omit<Highlight, 'id' | 'memo'>,
      trigger: 'memo' | 'highlight',
    ) => {
      const highlightWithMemo = { ...highlight, id: Date.now(), memo: '' };
      setHighlights((prev) => {
        if (!prev) {
          return [highlightWithMemo];
        }
        return [...prev, highlightWithMemo];
      });
      if (contentRef.current) {
        addHighlightToDOM(contentRef.current, highlightWithMemo);
        trackPostHogEvent('highlight_created', {
          article_id: highlight.articleId,
          highlight_id: highlightWithMemo.id,
          persistence: 'local',
          trigger,
        });
      }
    },
    [contentRef, setHighlights],
  );

  const removeHighlight = useCallback(
    ({
      id,
      trigger = 'panel',
    }: {
      id: number;
      trigger?: 'toolbar' | 'panel';
    }) => {
      setHighlights((prev) => prev.filter((h) => h.id !== id));
      removeHighlightFromDOM(id);
      trackPostHogEvent('highlight_deleted', {
        article_id: articleId,
        highlight_id: id,
        persistence: 'local',
        trigger,
        has_memo: !!highlights?.find((item) => item.id === id)?.memo,
      });
    },
    [setHighlights, articleId, highlights],
  );

  const updateMemo = useCallback(
    (id: number, memo: string, onSettled?: MemoSaveCallback) => {
      setHighlights((prev) =>
        prev.map((highlight) =>
          highlight.id === id ? { ...highlight, memo } : highlight,
        ),
      );
      onSettled?.(true);
    },
    [setHighlights],
  );

  return {
    highlights,
    isHighlightLoaded: !!highlights,
    addHighlight,
    removeHighlight,
    updateMemo,
  };
};
