import { useModal, useDevice, Checkbox } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useState } from 'react';
import ArticleDeleteModal from '../ArticleDeleteModal/ArticleDeleteModal';
import ArticleSelectionCard from '../ArticleSelectionCard/ArticleSelectionCard';
import { observeExposure, trackCardClick } from '@/libs/posthog/exposure';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import ArticleCard from '@/pages/today/components/ArticleCard/ArticleCard';
import type { Article } from '@/types/articles';
import type { Device } from '@bombom/shared/ui-web';

interface ArticleListProps {
  articles: Article[];
  listId?: string;
  editMode?: boolean;
  checkedIds?: number[];
  onCheck?: (id: number) => void;
  onDeleteArticle?: (articleIds: number[]) => void;
}

const ArticleList = ({
  articles,
  listId,
  editMode,
  checkedIds,
  onCheck,
  onDeleteArticle,
}: ArticleListProps) => {
  const device = useDevice();
  const isMobile = device === 'mobile';
  const isPC = device === 'pc';
  const isSelecting = editMode && checkedIds !== undefined;
  const [pendingDeleteArticle, setPendingDeleteArticle] =
    useState<Article | null>(null);
  const { modalRef, isOpen, openModal, closeModal } = useModal();

  const hasBookmarkedArticles = pendingDeleteArticle?.isBookmarked ?? false;

  const handleDeleteClick = (article: Article) => {
    trackPostHogEvent('article_delete_started', {
      article_id: article.articleId,
      count: 1,
      has_bookmark: article.isBookmarked,
    });
    setPendingDeleteArticle(article);
    openModal();
  };

  const handleConfirmDelete = () => {
    if (pendingDeleteArticle) {
      onDeleteArticle?.([pendingDeleteArticle.articleId]);
      setPendingDeleteArticle(null);
    }
  };

  return (
    <>
      <Container device={device}>
        {articles.map((article, index) => (
          <ArticleItem
            ref={observeExposure('article_impression', {
              list_id: listId,
              position: index + 1,
              article_id: article.articleId,
              is_read: article.isRead,
              section:
                location.pathname === '/bookmark'
                  ? 'bookmark'
                  : location.search.includes('search=')
                    ? 'search'
                    : 'storage',
              content_type: 'article',
              is_bookmarked: article.isBookmarked,
            })}
            key={article.articleId}
            isMobile={isMobile}
          >
            {isSelecting && !isPC ? (
              <ArticleSelectionCard
                article={article}
                checked={checkedIds.includes(article.articleId)}
                onCheck={() => onCheck?.(article.articleId)}
              />
            ) : (
              <>
                {isSelecting && (
                  <Checkbox
                    variant="outlined"
                    id={String(article.articleId)}
                    checked={checkedIds.includes(article.articleId)}
                    onChange={() => onCheck?.(article.articleId)}
                  />
                )}
                <ArticleCard
                  onClick={() => {
                    trackCardClick('article_clicked', {
                      list_id: listId,
                      position: index + 1,
                      article_id: article.articleId,
                      is_read: article.isRead,
                      section:
                        location.pathname === '/bookmark'
                          ? 'bookmark'
                          : location.search.includes('search=')
                            ? 'search'
                            : 'storage',
                      content_type: 'article',
                      is_bookmarked: article.isBookmarked,
                    });
                  }}
                  data={article}
                  readVariant="badge"
                  onDelete={() => handleDeleteClick(article)}
                />
              </>
            )}
          </ArticleItem>
        ))}
      </Container>
      <ArticleDeleteModal
        modalRef={modalRef}
        isOpen={isOpen}
        closeModal={closeModal}
        onDelete={handleConfirmDelete}
        hasBookmarkedArticles={hasBookmarkedArticles}
      />
    </>
  );
};

export default ArticleList;

const Container = styled.ul<{ device: Device }>`
  width: 100%;

  display: flex;
  gap: ${({ device }) => (device === 'mobile' ? '0' : '16px')};
  flex-direction: column;
`;

const ArticleItem = styled.li<{ isMobile: boolean }>`
  padding: ${({ isMobile }) => isMobile && '8px 0'};

  display: flex;
  gap: 8px;

  &:not(:last-child) {
    border-bottom: ${({ theme, isMobile }) =>
      isMobile && `2px solid ${theme.colors.dividers}`};
  }
`;
