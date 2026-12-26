import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import useArticles from '../../hooks/useArticles';
import { useSelectedDeleteIds } from '../../hooks/useSelectedDeleteIds';
import { useStorageTracking } from '../../hooks/useStorageTracking';
import { isValidKeyword } from '../../utils/isValidKeyword';
import ArticleList from '../ArticleList/ArticleList';
import ArticleListControls from '../ArticleListControls/ArticleListControls';
import EmptySearchCard from '../EmptySearchCard/EmptySearchCard';
import InvalidSearchCard from '../InvalidSearchCard/InvalidSearchCard';
import Pagination from '@/components/Pagination/Pagination';
import ArticleCardListSkeleton from '@/pages/today/components/ArticleCardList/ArticleCardListSkeleton';
import EmptyLetterCard from '@/pages/today/components/EmptyLetterCard/EmptyLetterCard';
import type { GetStorageArticlesParams } from '@/apis/articles/articles.api';

interface PCStorageContentProps {
  baseQueryParams: GetStorageArticlesParams;
  editMode: boolean;
  enableEditMode: () => void;
  disableEditMode: () => void;
  deleteArticles: (articleIds: number[]) => void;
  onPageChange: (page: number) => void;
  page: number;
  resetPage: () => void;
  totalStorageCount: number;
}

export default function PCStorageContent({
  baseQueryParams,
  editMode,
  enableEditMode,
  disableEditMode,
  deleteArticles,
  onPageChange,
  page,
  resetPage,
  totalStorageCount,
}: PCStorageContentProps) {
  const { t } = useTranslation();
  const queryParams = {
    ...baseQueryParams,
    page: (baseQueryParams.page ?? 1) - 1,
  };

  const { data: articles, isLoading } = useArticles(queryParams);
  const articleList = articles?.content || [];
  const emptyKeyword = !baseQueryParams.keyword;
  // 잘못된 검색어(한 글자 등)일 때는 목록을 숨기지만 조회 결과는 검색어 없는 전체 목록이다. 보이지 않는 글이 선택되지 않게 막는다
  const hasInvalidKeyword =
    !emptyKeyword && !isValidKeyword(baseQueryParams.keyword);

  const {
    selectedIds,
    hasBookmarkedArticles,
    isAllSelected,
    toggleSelectAll,
    toggleSelect,
    clearSelection,
  } = useSelectedDeleteIds(hasInvalidKeyword ? [] : articleList);

  const haveNoContent = articleList.length === 0;
  const totalPages = articles?.totalPages;

  useEffect(() => {
    if (totalPages === undefined) return;

    const lastValidPage = Math.max(totalPages, 1);

    if (page > lastValidPage) onPageChange(lastValidPage);
  }, [onPageChange, page, totalPages]);

  const listId = useStorageTracking(baseQueryParams, articles);
  const handleDeleteArticles = () => {
    deleteArticles(selectedIds);
    clearSelection();
  };

  const isFirstFilterEffect = useRef(true);
  useEffect(() => {
    if (isFirstFilterEffect.current) {
      isFirstFilterEffect.current = false;
      return;
    }
    resetPage();
  }, [
    baseQueryParams.newsletterId,
    baseQueryParams.keyword,
    baseQueryParams.unreadOnly,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    JSON.stringify(baseQueryParams.sort),
    resetPage,
  ]);

  useEffect(() => {
    clearSelection();
  }, [
    baseQueryParams.newsletterId,
    baseQueryParams.keyword,
    baseQueryParams.unreadOnly,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    JSON.stringify(baseQueryParams.sort),
    baseQueryParams.page,
    clearSelection,
  ]);

  return (
    <>
      <ArticleListControls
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
      {isLoading ? (
        <ArticleCardListSkeleton />
      ) : haveNoContent && baseQueryParams.keyword !== '' ? (
        <EmptySearchCard searchQuery={baseQueryParams.keyword ?? ''} />
      ) : haveNoContent ? (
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
          <Pagination
            currentPage={page}
            totalPages={articles?.totalPages ?? 1}
            onPageChange={onPageChange}
          />
        </>
      ) : (
        <InvalidSearchCard />
      )}
    </>
  );
}
