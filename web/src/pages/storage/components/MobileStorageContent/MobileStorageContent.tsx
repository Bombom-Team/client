import styled from '@emotion/styled';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useFetchAllArticles } from '../../hooks/useFetchAllArticles';
import { useSelectedDeleteIds } from '../../hooks/useSelectedDeleteIds';
import { useStorageTracking } from '../../hooks/useStorageTracking';
import { getAppliedArticlesQuery } from '../../utils/getAppliedArticlesQuery';
import { isValidKeyword } from '../../utils/isValidKeyword';
import ArticleList from '../ArticleList/ArticleList';
import EmptySearchCard from '../EmptySearchCard/EmptySearchCard';
import InvalidSearchCard from '../InvalidSearchCard/InvalidSearchCard';
import MobileArticleListControls from '../MobileArticleListControls/MobileArticleListControls';
import MobileSelectionControls from '../MobileSelectionControls/MobileSelectionControls';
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
  // 잘못된 검색어(한 글자 등)일 때는 목록을 숨기지만 조회 결과는 검색어 없는 전체 목록이다. 보이지 않는 글이 선택되지 않게 막는다
  const hasInvalidKeyword =
    !emptyKeyword && !isValidKeyword(baseQueryParams.keyword);

  const appliedQuery = getAppliedArticlesQuery(baseQueryParams);
  const isUnreadOnlyApplied =
    appliedQuery.type === 'list' && (appliedQuery.params.unreadOnly ?? false);
  const newsletterName = filters.newsletters?.find(
    ({ id }) => id === baseQueryParams.newsletterId,
  )?.name;
  const fetchAllArticles = useFetchAllArticles(baseQueryParams);

  const {
    selectedIds,
    totalCount,
    hasBookmarkedArticles,
    isAllSelected,
    isSelectingAll,
    toggleSelectAll,
    toggleSelect,
    clearSelection,
  } = useSelectedDeleteIds(hasInvalidKeyword ? [] : articleList, {
    listTotalCount: hasInvalidKeyword
      ? 0
      : (infiniteArticlesPages[0]?.totalElements ?? 0),
    fetchAllArticles,
  });

  const listId = useStorageTracking(
    baseQueryParams,
    infiniteArticlesPages[0],
    infiniteArticlesPages.length,
  );
  const handleCloseSelection = () => {
    clearSelection();
    disableEditMode();
  };

  const handleDeleteArticles = () => {
    deleteArticles(selectedIds);
    handleCloseSelection();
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
      {editMode ? (
        <MobileSelectionControls
          newsletterName={newsletterName}
          keyword={baseQueryParams.keyword}
          unreadOnly={isUnreadOnlyApplied}
          checkedCount={selectedIds.length}
          totalCount={totalCount}
          isAllSelected={isAllSelected}
          isSelectingAll={isSelectingAll}
          hasBookmarkedArticles={hasBookmarkedArticles}
          onToggleSelectAll={toggleSelectAll}
          onDeleteSelected={handleDeleteArticles}
          onClose={handleCloseSelection}
        />
      ) : (
        <MobileArticleListControls
          filters={filters}
          onEnterEditMode={enableEditMode}
          totalStorageCount={totalStorageCount}
        />
      )}
      {isInfiniteLoading ? (
        <ArticleCardListSkeleton />
      ) : IsContentsEmpty && baseQueryParams.keyword !== '' ? (
        <EmptySearchCard searchQuery={baseQueryParams.keyword ?? ''} />
      ) : IsContentsEmpty ? (
        <EmptyLetterCard title={t('storage.empty')} />
      ) : !hasInvalidKeyword ? (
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
