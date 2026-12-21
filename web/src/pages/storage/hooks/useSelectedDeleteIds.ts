import { useState, useMemo, useCallback } from 'react';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { Article } from '@/types/articles';

export function useSelectedDeleteIds(articleList: Article[]) {
  const [selectedList, setSelectedList] = useState<Article[]>([]);

  const isAllSelected = useMemo(
    () => selectedList.length === articleList.length && articleList.length > 0,
    [selectedList, articleList],
  );

  const selectedIds = useMemo(
    () => selectedList.map((article) => article.articleId),
    [selectedList],
  );

  const hasBookmarkedArticles = useMemo(
    () => selectedList.some((article) => article.isBookmarked),
    [selectedList],
  );

  const toggleSelectAll = useCallback(() => {
    trackPostHogEvent('article_selection_changed', {
      is_all: true,
      enabled: !isAllSelected,
      count: isAllSelected ? 0 : articleList.length,
    });
    if (isAllSelected) {
      setSelectedList([]);
    } else {
      setSelectedList(articleList);
    }
  }, [articleList, isAllSelected]);

  const toggleSelect = useCallback(
    (id: number) => {
      trackPostHogEvent('article_selection_changed', {
        article_id: id,
        enabled: !selectedIds.includes(id),
        count: selectedIds.length + (selectedIds.includes(id) ? -1 : 1),
      });
      setSelectedList((prev) => {
        const article = articleList.find((a) => a.articleId === id);
        if (!article) return prev;

        return prev.some((a) => a.articleId === id)
          ? prev.filter((a) => a.articleId !== id)
          : [...prev, article];
      });
    },
    [articleList, selectedIds],
  );

  const clearSelection = useCallback(() => {
    setSelectedList([]);
  }, []);

  return {
    selectedIds,
    hasBookmarkedArticles,
    isAllSelected,
    toggleSelectAll,
    toggleSelect,
    clearSelection,
  };
}
