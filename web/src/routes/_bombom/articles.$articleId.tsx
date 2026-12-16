import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import {
  createFileRoute,
  useElementScrollRestoration,
  useRouterState,
} from '@tanstack/react-router';
import { t } from 'i18next';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { queries } from '@/apis/queries';
import MobileDetailHeader from '@/components/Header/MobileDetailHeader';
import { MOBILE_HORIZONTAL_PADDING } from '@/components/PageLayout/PageLayout.constants';
import ProgressBar from '@/components/ProgressBar/ProgressBar';
import Spacing from '@/components/Spacing/Spacing';
import useScrollProgress from '@/hooks/useScrollProgress';
import { useScrollThreshold } from '@/hooks/useScrollThreshold';
import { useReadingSession } from '@/libs/posthog/useReadingSession';
import ArticleActionButtons from '@/pages/detail/components/ArticleActionButtons/ArticleActionButtons';
import ArticleBody from '@/pages/detail/components/ArticleBody/ArticleBody';
import ArticleFontSizeControl from '@/pages/detail/components/ArticleFontSizeControl/ArticleFontSizeControl';
import ArticleHeader from '@/pages/detail/components/ArticleHeader/ArticleHeader';
import ReadCompleteCheck from '@/pages/detail/components/ReadCompleteCheck/ReadCompleteCheck';
import TodayUnreadArticlesSection from '@/pages/detail/components/TodayUnreadArticlesSection/TodayUnreadArticlesSection';
import useArticleAsReadMutation from '@/pages/detail/hooks/useArticleAsReadMutation';
import { useArticleBookmark } from '@/pages/detail/hooks/useArticleBookmark';
import { useArticleFontSize } from '@/pages/detail/hooks/useArticleFontSize';
import { throwNotFoundForApiError } from '@/utils/routeError';
import type { Device } from '@bombom/shared/ui-web';
import BookmarkActiveIcon from '#/assets/svg/bookmark-active.svg';
import BookmarkInactiveIcon from '#/assets/svg/bookmark-inactive.svg';

const ARTICLE_MAX_WIDTH = 700;

export const Route = createFileRoute('/_bombom/articles/$articleId')({
  validateSearch: (search): { highlightId?: number } => {
    const id = search.highlightId;
    return typeof id === 'number' && Number.isSafeInteger(id) && id > 0
      ? { highlightId: id }
      : {};
  },
  loader: async ({ context, params }) => {
    try {
      const currentArticle = await context.queryClient.fetchQuery(
        queries.articleById({ id: Number(params.articleId) }),
      );

      return { currentArticle };
    } catch (error) {
      return throwNotFoundForApiError(error, [403, 404]);
    }
  },
  head: () => ({
    meta: [
      {
        name: 'robots',
        content: 'noindex, nofollow',
      },
      {
        title: t('meta.title.articleDetail'),
      },
    ],
  }),
  component: ArticleDetailPage,
});

function ArticleDetailPage() {
  const { t } = useTranslation();
  const { articleId } = Route.useParams();
  const { currentArticle: loadedArticle } = Route.useLoaderData();
  const { highlightId } = Route.useSearch();
  const entryKey = useRouterState({
    select: (state) => state.location.state.__TSR_key,
  });
  const savedEntryPosition = useElementScrollRestoration({
    getElement: () => window,
  });
  const articleIdNumber = Number(articleId);
  const contentRef = useRef<HTMLDivElement>(null);
  const device = useDevice();
  const { percentage, selectFontSize } = useArticleFontSize();
  const { data: currentArticle } = useQuery({
    ...queries.articleById({ id: articleIdNumber }),
    initialData: loadedArticle,
    refetchOnMount: false,
  });

  const { mutate: updateArticleAsRead } = useArticleAsReadMutation({
    articleId: articleIdNumber,
    newsletterCategory: currentArticle?.newsletter.category,
  });
  const { isBookmarked, toggleBookmark } = useArticleBookmark({
    articleId: articleIdNumber,
  });

  const { progressPercentage } = useScrollProgress();
  useReadingSession(
    contentRef,
    articleIdNumber,
    'article',
    currentArticle?.isRead,
  );

  useScrollThreshold({
    enabled: !currentArticle?.isRead && !!currentArticle,
    threshold: 50,
    throttleMs: 500,
    scrollRef: contentRef,
    onTrigger: updateArticleAsRead,
  });

  return (
    <>
      {device !== 'pc' && (
        <MobileDetailHeader
          right={
            <RightActions>
              {currentArticle.isRead && <ReadCompleteCheck size={28} />}
              <ArticleFontSizeControl
                percentage={percentage}
                onSelect={selectFontSize}
              />
              <BookmarkButton type="button" onClick={toggleBookmark}>
                <BookmarkIcon
                  as={isBookmarked ? BookmarkActiveIcon : BookmarkInactiveIcon}
                  width={28}
                  height={28}
                />
              </BookmarkButton>
            </RightActions>
          }
        />
      )}

      <Container>
        <ArticleContent device={device}>
          <ArticleProgressBar
            rate={progressPercentage}
            transition={false}
            variant="rectangular"
            device={device}
          />
          <ArticleReadingIntro>
            <ArticleHeader
              title={currentArticle.title ?? ''}
              newsletterCategory={currentArticle.newsletter?.category ?? ''}
              newsletterName={currentArticle.newsletter?.name ?? ''}
              arrivedDateTime={new Date(currentArticle.arrivedDateTime ?? '')}
              expectedReadTime={currentArticle.expectedReadTime ?? 1}
            />
          </ArticleReadingIntro>
          <Divider />

          <ArticleBodyWrapper device={device}>
            <ArticleBody
              key={entryKey}
              hasSavedEntryPosition={savedEntryPosition !== undefined}
              highlightId={highlightId}
              contentRef={contentRef}
              articleId={articleIdNumber}
              articleTitle={currentArticle.title}
              newsletterName={currentArticle.newsletter.name}
              articleContent={currentArticle.contents}
              fontSizePercentage={percentage}
            />
          </ArticleBodyWrapper>
          <Spacing size={24} />
          <Divider />

          <ContentDescription>{t('detail.shareMessage')}</ContentDescription>

          <TodayUnreadArticlesSection articleId={articleIdNumber} />
        </ArticleContent>

        {device === 'pc' && (
          <ArticleActionButtons
            isRead={currentArticle.isRead}
            bookmarked={isBookmarked}
            percentage={percentage}
            onBookmarkClick={toggleBookmark}
            onFontSizeSelect={selectFontSize}
          />
        )}
      </Container>
    </>
  );
}

const Container = styled.div`
  position: relative;
  width: 100%;
`;

const ArticleContent = styled.div<{ device: Device }>`
  max-width: ${ARTICLE_MAX_WIDTH}px;
  margin: 0 auto;
  padding: ${({ device }) => (device === 'mobile' ? '0' : '0 16px')};
  border-right: 1px solid
    ${({ theme, device }) =>
      device === 'mobile' ? 'transparent' : theme.colors.stroke};
  border-left: 1px solid
    ${({ theme, device }) =>
      device === 'mobile' ? 'transparent' : theme.colors.stroke};

  display: flex;
  gap: 20px;
  flex-direction: column;
  align-items: center;
`;

const ArticleBodyWrapper = styled.div<{ device: Device }>`
  width: ${({ device }) =>
    device === 'mobile'
      ? `calc(100% + ${MOBILE_HORIZONTAL_PADDING}px)`
      : '100%'};
  margin: ${({ device }) =>
    device === 'mobile' ? `0 -${MOBILE_HORIZONTAL_PADDING / 2}px` : '0'};
`;

const ArticleReadingIntro = styled.div`
  width: 100%;
  margin-bottom: 4px;
`;

const ArticleProgressBar = styled(ProgressBar)<{ device: Device }>`
  position: fixed;
  top: ${({ device, theme }) =>
    device === 'pc'
      ? `calc(${theme.heights.headerPC} + ${theme.safeArea.top} + 40px)`
      : `calc(${theme.heights.headerMobile} + ${theme.safeArea.top})`};
  z-index: ${({ theme }) => theme.zIndex.floating};
  height: 4px;
`;

const Divider = styled.div`
  width: 100%;
  height: 1px;

  background-color: ${({ theme }) => theme.colors.dividers};
`;

const ContentDescription = styled.p`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const BookmarkButton = styled.button`
  padding: 8px;

  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.white};

  & > svg {
    transition: transform 0.2s ease;
  }

  &:hover > svg {
    transform: scale(1.1);
  }
`;

const RightActions = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;
`;

const BookmarkIcon = styled.svg`
  color: ${({ theme }) => theme.colors.primaryBomBom};
`;
