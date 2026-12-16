import { theme } from '@bombom/shared';
import { Button, ChevronIcon, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { createFileRoute, useRouterState } from '@tanstack/react-router';
import { t } from 'i18next';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { queries } from '@/apis/queries';
import MobileDetailHeader from '@/components/Header/MobileDetailHeader';
import { useAuth } from '@/contexts/AuthContext';
import { trackEvent } from '@/libs/googleAnalytics/gaEvents';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import { processContent } from '@/pages/detail/components/ArticleContent/ArticleContent.utils';
import ArticleFontSizeControl from '@/pages/detail/components/ArticleFontSizeControl/ArticleFontSizeControl';
import ArticleHeader from '@/pages/detail/components/ArticleHeader/ArticleHeader';
import { useArticleFontSize } from '@/pages/detail/hooks/useArticleFontSize';
import PreviousArticleContent from '@/pages/newsletter-detail/components/PreviousArticleContent';
import { openSubscribeLink } from '@/pages/newsletter-detail/utils';
import { cutHtmlByTextRatio } from '@/utils/element';
import { throwNotFoundForApiError } from '@/utils/routeError';

export const Route = createFileRoute('/_bombom/articles/previous/$articleId')({
  loader: async ({ context, params }) => {
    try {
      const article = await context.queryClient.fetchQuery(
        queries.previousArticleDetail({ id: Number(params.articleId) }),
      );

      return { article };
    } catch (error) {
      return throwNotFoundForApiError(error, [400, 404]);
    }
  },
  head: () => ({
    meta: [
      {
        name: 'robots',
        content: 'noindex, nofollow',
      },
      {
        title: t('meta.title.previousArticleDetail'),
      },
    ],
  }),
  component: RouteComponent,
});

function RouteComponent() {
  const { t } = useTranslation();
  const device = useDevice();
  const { percentage, selectFontSize } = useArticleFontSize();
  const { userProfile, isLoggedIn } = useAuth();
  const { article } = Route.useLoaderData();
  const { articleId } = Route.useParams();
  useTrackedView(
    'newsletter_preview_opened',
    { article_id: Number(articleId) },
    !!article,
  );
  const { subscribeUrl } = useRouterState({
    select: (routerState) => ({
      subscribeUrl: routerState.location.state.subscribeUrl,
    }),
  });

  const shouldShowSubscribePrompt =
    !!article?.exposureRatio && article.exposureRatio !== 100;

  const bodyContent = useMemo(
    () => cutHtmlByTextRatio(article?.contents, article?.exposureRatio),
    [article?.contents, article?.exposureRatio],
  );
  const processedContent = useMemo(
    () => processContent(article?.newsletter.name ?? '', bodyContent),
    [article?.newsletter.name, bodyContent],
  );

  const handleSubscribeClick = () => {
    trackPostHogEvent('newsletter_subscribe_clicked', {
      article_id: Number(articleId),
      content_type: 'preview',
    });
    trackEvent({
      category: 'Newsletter',
      action: '구독하기 버튼 클릭',
      label: article.newsletter.name,
    });
    openSubscribeLink(subscribeUrl, article.newsletter.name, userProfile);
  };

  const handleScrollUp = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getSubscribeButtonText = () => {
    if (!isLoggedIn) return t('article.previous.loginToSubscribe');

    if (article.isSubscribed) return t('article.previous.subscribed');
    return t('article.previous.goSubscribe');
  };

  return (
    <Container>
      {device !== 'pc' && (
        <MobileDetailHeader
          right={
            <MobileHeaderActions>
              <ArticleFontSizeControl
                percentage={percentage}
                onSelect={selectFontSize}
              />
              <Button onClick={handleSubscribeClick}>
                {t('article.previous.subscribeNow')}
              </Button>
            </MobileHeaderActions>
          }
        />
      )}

      <ArticleReadingIntro>
        <ArticleHeader
          title={article.title}
          newsletterCategory={article.newsletter.category}
          newsletterName={article.newsletter.name}
          arrivedDateTime={new Date(article.arrivedDateTime)}
          expectedReadTime={article.expectedReadTime}
        />
      </ArticleReadingIntro>
      <Divider />

      <PreviousArticleContent
        content={processedContent}
        showGradient={shouldShowSubscribePrompt}
        fontSizePercentage={percentage}
      />

      {shouldShowSubscribePrompt && (
        <SubscribePrompt>
          <SubscribePromptText>
            {t('article.previous.prompt')}
          </SubscribePromptText>
          <SubscribePromptButton
            onClick={handleSubscribeClick}
            disabled={!isLoggedIn || (isLoggedIn && article.isSubscribed)}
          >
            {getSubscribeButtonText()}
          </SubscribePromptButton>
        </SubscribePrompt>
      )}

      <Divider />

      {device === 'pc' && (
        <ActionButtonWrapper>
          <ArticleFontSizeControl
            percentage={percentage}
            onSelect={selectFontSize}
          />
          <SubscribeButton
            type="button"
            onClick={handleSubscribeClick}
            disabled={!isLoggedIn || (isLoggedIn && article.isSubscribed)}
          >
            {t('article.previous.subscribe')}
          </SubscribeButton>

          <ActionButton type="button" onClick={handleScrollUp}>
            <ChevronIcon
              direction="up"
              width={28}
              height={28}
              color={theme.colors.icons}
            />
          </ActionButton>
        </ActionButtonWrapper>
      )}
    </Container>
  );
}

const Container = styled.div`
  width: 100%;
  max-width: 700px;
  margin: 0 auto;
  padding: 28px;
  border-right: 1px solid ${({ theme }) => theme.colors.stroke};
  border-left: 1px solid ${({ theme }) => theme.colors.stroke};

  display: flex;
  gap: 20px;
  flex-direction: column;
  align-items: center;
`;

const ArticleReadingIntro = styled.div`
  width: 100%;
  margin-bottom: 4px;
`;

const Divider = styled.div`
  width: 100%;
  height: 1px;

  background-color: ${({ theme }) => theme.colors.dividers};
`;

const ActionButtonWrapper = styled.div`
  position: fixed;
  top: 80vh;
  left: 10%;
  z-index: ${({ theme }) => theme.zIndex.floating};
  width: 56px;
  padding: 4px 0;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 12px;
  box-shadow: 0 2px 8px rgb(0 0 0 / 5%);

  display: flex;
  gap: 8px;
  flex-direction: column;
  align-items: center;

  background-color: ${({ theme }) => theme.colors.dividers};
`;

const MobileHeaderActions = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;
`;

const ActionButton = styled.button`
  width: 44px;
  height: 44px;
  padding: 8px;
  border-radius: 50%;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.white};

  & > svg {
    transition: transform 0.2s ease;
  }

  &:hover > svg {
    transform: scale(1.1);
  }

  &:disabled {
    background-color: ${({ theme }) => theme.colors.disabledBackground};
    cursor: not-allowed;
  }
`;

const SubscribeButton = styled(ActionButton)`
  background-color: ${({ theme }) => theme.colors.primaryBomBom};
  color: ${({ theme }) => theme.colors.white};
`;

const SubscribePrompt = styled.div`
  width: 100%;
  padding: 24px 16px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 12px;

  display: flex;
  gap: 16px;
  flex-direction: column;
  align-items: center;

  background-color: ${({ theme }) => theme.colors.white};
`;

const SubscribePromptText = styled.p`
  margin: 0;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Regular};
  text-align: center;
`;

const SubscribePromptButton = styled(Button)`
  width: 100%;
  padding: 12px 24px;

  font: ${({ theme }) => theme.fonts.t6Regular};
`;
