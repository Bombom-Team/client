import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute, useSearch } from '@tanstack/react-router';
import { t } from 'i18next';
import { useTranslation } from 'react-i18next';
import { queries } from '@/apis/queries';
import { PC_CONTENT_MAX_WIDTH } from '@/components/PageLayout/PageLayout.constants';
import Skeleton from '@/components/Skeleton/Skeleton';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import ArticleList from '@/pages/storage/components/ArticleList/ArticleList';
import NewsLetterFilter from '@/pages/storage/components/NewsletterFilter/NewsletterFilter';
import NewsletterFilterSkeleton from '@/pages/storage/components/NewsletterFilter/NewsletterFilterSkeleton';
import QuickMenu from '@/pages/storage/components/QuickMenu/QuickMenu';
import { useDeleteArticlesMutation } from '@/pages/storage/hooks/useDeleteArticlesMutation';
import ArticleCardListSkeleton from '@/pages/today/components/ArticleCardList/ArticleCardListSkeleton';
import EmptyLetterCard from '@/pages/today/components/EmptyLetterCard/EmptyLetterCard';
import type { Device } from '@bombom/shared/ui-web';
import BookmarkIcon from '#/assets/svg/bookmark-inactive.svg';

export const Route = createFileRoute('/_bombom/_main/bookmark')({
  head: () => ({
    meta: [
      {
        name: 'robots',
        content: 'noindex, nofollow',
      },
      {
        title: t('meta.title.bookmark'),
      },
    ],
  }),
  component: BookmarkPage,
  validateSearch: (search: { newsletterId?: number }) => {
    return {
      newsletterId: search.newsletterId,
    };
  },
});

function BookmarkPage() {
  const { t } = useTranslation();
  const newsletterIdParam = useSearch({
    from: '/_bombom/_main/bookmark',
    select: (state) => state.newsletterId,
  });
  const { data: articles, isLoading } = useQuery(
    queries.bookmarks({
      newsletterId: newsletterIdParam,
      size: 100, // 페이지네이션 없이 구현
    }),
  );
  useTrackedView(
    'bookmark_list_viewed',
    { count: articles?.content?.length },
    !!articles,
  );
  const device = useDevice();

  const totalElements = articles?.totalElements ?? 0;

  const { data: newsletterCounts } = useQuery(
    queries.bookmarksStatisticsNewsletters(),
  );
  const { mutate: deleteArticles } = useDeleteArticlesMutation('bookmark');

  const bookmarkContent = articles?.content ?? [];
  const haveNoContent = !isLoading && bookmarkContent.length === 0;

  return (
    <Container>
      <MainSection>
        <TitleWrapper>
          <BookmarkStorageIcon />
          <Title>{t('archive.bookmark.title')}</Title>
        </TitleWrapper>

        <ContentWrapper device={device}>
          <SidebarSection device={device}>
            {device === 'pc' && <QuickMenu />}
            {!newsletterCounts ? (
              <NewsletterFilterSkeleton />
            ) : (
              <NewsLetterFilter filters={newsletterCounts} />
            )}

            {device !== 'pc' && <QuickMenu />}
          </SidebarSection>

          <MainContentSection device={device}>
            <SummaryBar>
              {isLoading ? (
                <Skeleton width="80px" height="20px" />
              ) : (
                <ResultsInfo>
                  {t('archive.bookmark.total', { count: totalElements })}
                </ResultsInfo>
              )}
            </SummaryBar>
            {isLoading ? (
              <ArticleCardListSkeleton />
            ) : haveNoContent ? (
              <EmptyLetterCard variant="bookmark" />
            ) : (
              <ArticleList
                articles={bookmarkContent}
                onDeleteArticle={deleteArticles}
              />
            )}
          </MainContentSection>
        </ContentWrapper>
      </MainSection>
    </Container>
  );
}

const Container = styled.div`
  width: 100%;
  max-width: ${PC_CONTENT_MAX_WIDTH}px;

  display: flex;
  flex: 1;
  align-items: stretch;
  justify-content: center;
`;

const MainSection = styled.div`
  width: 100%;

  display: flex;
  gap: 20px;
  flex-direction: column;
  align-items: flex-start;
`;

const TitleWrapper = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const Title = styled.h1`
  font: ${({ theme }) => theme.fonts.t11Bold};
`;

const ContentWrapper = styled.div<{ device: Device }>`
  width: 100%;

  display: flex;
  gap: ${({ device }) => (device === 'pc' ? '32px' : '20px')};
  flex: 1;
  flex-direction: ${({ device }) => (device === 'pc' ? 'row' : 'column')};
  align-items: flex-start;
`;

const SidebarSection = styled.div<{ device: Device }>`
  width: ${({ device }) => (device === 'pc' ? '320px' : '100%')};

  display: flex;
  gap: 20px;
  flex-direction: column;

  order: ${({ device }) => (device === 'pc' ? 2 : 0)};
`;

const MainContentSection = styled.div<{ device: Device }>`
  width: 100%;

  display: flex;
  gap: 20px;
  flex: 1;
  flex-direction: column;
  align-self: stretch;

  order: 1;
`;

const BookmarkStorageIcon = styled(BookmarkIcon)`
  width: 36px;
  height: 36px;
  padding: 8px;
  border-radius: 50%;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.primaryBomBom};
  color: ${({ theme }) => theme.colors.white};
  text-align: center;
`;

const SummaryBar = styled.div`
  width: 100%;
  margin-bottom: 24px;

  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const ResultsInfo = styled.div`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;
