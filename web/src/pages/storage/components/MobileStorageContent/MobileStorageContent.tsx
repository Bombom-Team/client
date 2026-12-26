import styled from '@emotion/styled';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelectedDeleteIds } from '../../hooks/useSelectedDeleteIds';
import { useStorageTracking } from '../../hooks/useStorageTracking';
import { isValidKeyword } from '../../utils/isValidKeyword';
import ArticleList from '../ArticleList/ArticleList';
import EmptySearchCard from '../EmptySearchCard/EmptySearchCard';
import InvalidSearchCard from '../InvalidSearchCard/InvalidSearchCard';
import MobileArticleListControls from '../MobileArticleListControls/MobileArticleListControls';
import useInfiniteArticles from '@/pages/storage/hooks/useInfiniteArticles';
import ArticleCardListSkeleton from '@/pages/today/components/ArticleCardList/ArticleCardListSkeleton';
import EmptyLetterCard from '@/pages/today/components/EmptyLetterCard/EmptyLetterCard';
import type { GetStorageArticlesParams } from '@/apis/articles/articles.api';
import type { NewsletterFilters } from '@/types/articles';

interface MobileStorageContentProps {
  filters: NewsletterFilters;
  baseQueryParams: GetStorageArticlesParams;
  editMode: boolean;
  enableEditMode: () => void;
  disableEditMode: () => void;
  deleteArticles: (articleIds: number[]) => void;
  resetPage: () => void;
  totalStorageCount: number;
}

export default function MobileStorageContent({
  filters,
  baseQueryParams,
  editMode,
  enableEditMode,
  disableEditMode,
  deleteArticles,
  resetPage,
  totalStorageCount,
}: MobileStorageContentProps) {
  const { t } = useTranslation();
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const {
    data: infiniteArticles,
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    isLoading: isInfiniteLoading,
  } = useInfiniteArticles(baseQueryParams);

  const infiniteArticlesPages = infiniteArticles?.pages || [];
  const articleList = [
    ...new Map(
      infiniteArticlesPages
        .flatMap((page) => page?.content || [])
        .map((article) => [article.articleId, article]),
    ).values(),
  ];

  const IsContentsEmpty = !isInfiniteLoading && articleList.length === 0;
  const emptyKeyword = !baseQueryParams.keyword;

  const {
    selectedIds,
    hasBookmarkedArticles,
    isAllSelected,
    toggleSelectAll,
    toggleSelect,
    clearSelection,
  } = useSelectedDeleteIds(articleList);

  const listId = useStorageTracking(
    baseQueryParams,
    infiniteArticlesPages[0],
    infiniteArticlesPages.length,
  );
  const handleDeleteArticles = () => {
    deleteArticles(selectedIds);
    clearSelection();
  };

  useEffect(() => {
    if (!loadMoreRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasNextPage && !isFetching) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(loadMoreRef.current);

    return () => observer.disconnect();
  }, [hasNextPage, isFetching, fetchNextPage]);

  const isFirstFilterEffect = useRef(true);
  useEffect(() => {
    clearSelection();
    if (isFirstFilterEffect.current) {
      isFirstFilterEffect.current = false;
      return;
    }
    resetPage();
  }, [
    baseQueryParams.keyword,
    baseQueryParams.newsletterId,
    baseQueryParams.unreadOnly,
    baseQueryParams.sort,
    clearSelection,
    resetPage,
  ]);

  return (
    <>
      <MobileArticleListControls
        filters={filters}
        editMode={editMode}
        onEnterEditMode={enableEditMode}
        onExitEditMode={disableEditMode}
        onDeleteSelected={handleDeleteArticles}
        checkedCount={selectedIds.length}
        isAllSelected={isAllSelected}
        onToggleSelectAll={toggleSelectAll}
        hasBookmarkedArticles={hasBookmarkedArticles}
        totalStorageCount={totalStorageCount}
      />
      {isInfiniteLoading ? (
        <ArticleCardListSkeleton />
      ) : IsContentsEmpty && baseQueryParams.keyword !== '' ? (
        <EmptySearchCard searchQuery={baseQueryParams.keyword ?? ''} />
      ) : IsContentsEmpty ? (
        <EmptyLetterCard title={t('storage.empty')} />
      ) : emptyKeyword || isValidKeyword(baseQueryParams.keyword) ? (
        <>
          <ArticleList
            listId={listId}
            articles={articleList}
            editMode={editMode}
            checkedIds={selectedIds}
            onCheck={toggleSelect}
            onDeleteArticle={(articleIds) => deleteArticles(articleIds)}
          />
          {/* 무한 스크롤 로딩 트리거 */}
          <LoadMoreTrigger ref={loadMoreRef} />
          {isFetchingNextPage && (
            <LoadingSpinner>{t('storage.loading')}</LoadingSpinner>
          )}
        </>
      ) : (
        <InvalidSearchCard />
      )}
    </>
  );
}

const LoadMoreTrigger = styled.div`
  width: 100%;
  height: 20px;
`;

const LoadingSpinner = styled.div`
  padding: 20px;

  display: flex;
  align-items: center;
  justify-content: center;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;
