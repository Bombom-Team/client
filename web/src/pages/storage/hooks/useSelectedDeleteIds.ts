import { toast } from '@bombom/shared/ui-web';
import { useState, useMemo, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { AllArticles } from './useFetchAllArticles';
import type { Article } from '@/types/articles';

interface UseSelectedDeleteIdsParams {
  /** 전체 선택의 기준 개수. 없으면 articleList에 있는 글만 전체로 본다 */
  totalCount?: number;
  /** articleList에 아직 없는 글까지 전체 선택할 때 모든 글을 가져온다 */
  fetchAllArticles?: () => Promise<AllArticles>;
}

export function useSelectedDeleteIds(
  articleList: Article[],
  {
    totalCount: listTotalCount = articleList.length,
    fetchAllArticles,
  }: UseSelectedDeleteIdsParams = {},
) {
  const { t } = useTranslation();
  const [selectedList, setSelectedList] = useState<Article[]>([]);
  const [isSelectingAll, setIsSelectingAll] = useState(false);
  // 전체를 가져오며 확인한 최신 개수. 목록의 개수가 바뀌면 다시 목록 값을 따른다
  const [checkedTotal, setCheckedTotal] = useState<{
    listTotalCount: number;
    totalCount: number;
  } | null>(null);
  const totalCount =
    checkedTotal?.listTotalCount === listTotalCount
      ? checkedTotal.totalCount
      : listTotalCount;
  // 가져오는 동안 선택을 바꾸거나 비우면(닫기, 필터 변경) 늦게 온 결과를 버린다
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

  const cancelSelectAll = useCallback(() => {
    selectAllRequestRef.current += 1;
    setIsSelectingAll(false);
  }, []);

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
      const result = await fetchAllArticles();
      if (requestId === selectAllRequestRef.current) {
        setCheckedTotal({ listTotalCount, totalCount: result.totalCount });
        selectAll(result.articles);
      }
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
    listTotalCount,
    selectAll,
    t,
    totalCount,
  ]);

  const toggleSelect = useCallback(
    (id: number) => {
      cancelSelectAll();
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
    [articleList, cancelSelectAll, selectedIds],
  );

  const clearSelection = useCallback(() => {
    cancelSelectAll();
    setCheckedTotal(null);
    setSelectedList([]);
  }, [cancelSelectAll]);

  return {
    selectedIds,
    totalCount,
    hasBookmarkedArticles,
    isAllSelected,
    isSelectingAll,
    toggleSelectAll,
    toggleSelect,
    clearSelection,
  };
}
