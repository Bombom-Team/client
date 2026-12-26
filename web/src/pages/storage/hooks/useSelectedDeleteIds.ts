import { toast } from '@bombom/shared/ui-web';
import { useState, useMemo, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { Article } from '@/types/articles';

interface UseSelectedDeleteIdsParams {
  /** 전체 선택의 기준 개수. 없으면 articleList에 있는 글만 전체로 본다 */
  totalCount?: number;
  /** articleList에 아직 없는 글까지 전체 선택할 때 모든 글을 가져온다 */
  fetchAllArticles?: () => Promise<Article[]>;
}

export function useSelectedDeleteIds(
  articleList: Article[],
  {
    totalCount = articleList.length,
    fetchAllArticles,
  }: UseSelectedDeleteIdsParams = {},
) {
  const { t } = useTranslation();
  const [selectedList, setSelectedList] = useState<Article[]>([]);
  const [isSelectingAll, setIsSelectingAll] = useState(false);
  // 가져오는 동안 선택을 비우면(닫기, 필터 변경) 늦게 온 결과를 버린다
  const selectAllRequestRef = useRef(0);

  const isAllSelected = useMemo(
    () => selectedList.length >= totalCount && totalCount > 0,
    [selectedList, totalCount],
  );

  const selectedIds = useMemo(
    () => selectedList.map((article) => article.articleId),
    [selectedList],
  );

  const hasBookmarkedArticles = useMemo(
    () => selectedList.some((article) => article.isBookmarked),
    [selectedList],
  );

  const selectAll = useCallback((articles: Article[]) => {
    trackPostHogEvent('article_selection_changed', {
      is_all: true,
      enabled: true,
      count: articles.length,
    });
    setSelectedList(articles);
  }, []);

  const toggleSelectAll = useCallback(async () => {
    if (isSelectingAll) return;

    if (isAllSelected) {
      trackPostHogEvent('article_selection_changed', {
        is_all: true,
        enabled: false,
        count: 0,
      });
      setSelectedList([]);
      return;
    }

    if (!fetchAllArticles || articleList.length >= totalCount) {
      selectAll(articleList);
      return;
    }

    selectAllRequestRef.current += 1;
    const requestId = selectAllRequestRef.current;
    setIsSelectingAll(true);
    try {
      const articles = await fetchAllArticles();
      if (requestId === selectAllRequestRef.current) selectAll(articles);
    } catch {
      if (requestId === selectAllRequestRef.current) {
        toast.error(t('storage.selection.selectAllError'));
      }
    } finally {
      if (requestId === selectAllRequestRef.current) setIsSelectingAll(false);
    }
  }, [
    articleList,
    fetchAllArticles,
    isAllSelected,
    isSelectingAll,
    selectAll,
    t,
    totalCount,
  ]);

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
    selectAllRequestRef.current += 1;
    setIsSelectingAll(false);
    setSelectedList([]);
  }, []);

  return {
    selectedIds,
    hasBookmarkedArticles,
    isAllSelected,
    isSelectingAll,
    toggleSelectAll,
    toggleSelect,
    clearSelection,
  };
}
