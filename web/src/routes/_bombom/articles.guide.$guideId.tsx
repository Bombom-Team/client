import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { createFileRoute } from '@tanstack/react-router';
import { t } from 'i18next';
import { useTranslation } from 'react-i18next';
import FloatingActionPanel from '@/components/FloatingActionPanel/FloatingActionPanel';
import MobileDetailHeader from '@/components/Header/MobileDetailHeader';
import Spacing from '@/components/Spacing/Spacing';
import { useLocalStorageState } from '@/hooks/useLocalStorageState';
import { useScrollThreshold } from '@/hooks/useScrollThreshold';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { confirmRead } from '@/libs/posthog/today';
import ArticleFontSizeControl from '@/pages/detail/components/ArticleFontSizeControl/ArticleFontSizeControl';
import ArticleHeader from '@/pages/detail/components/ArticleHeader/ArticleHeader';
import TodayUnreadArticlesSection from '@/pages/detail/components/TodayUnreadArticlesSection/TodayUnreadArticlesSection';
import { useArticleFontSize } from '@/pages/detail/hooks/useArticleFontSize';
import GuideArticleBody from '@/pages/guide-detail/components/GuideArticleBody';
import {
  GUIDE_MAIL_STORAGE_KEY,
  getGuideMails,
} from '@/pages/guide-detail/constants/guideMail';
import { useGuideAsReadMutation } from '@/pages/guide-detail/hooks/useGuideAsReadMutation';
import { formatDate } from '@/utils/date';
import type { LocalGuideMail } from '@/types/guide';

export const Route = createFileRoute('/_bombom/articles/guide/$guideId')({
  head: () => ({
    meta: [
      {
        name: 'robots',
        content: 'noindex, nofollow',
      },
      {
        title: t('meta.title.guideArticleDetail'),
      },
    ],
  }),
  component: GuideMailPage,
});

function GuideMailPage() {
  const { t } = useTranslation();
  const device = useDevice();
  const { percentage, selectFontSize } = useArticleFontSize();
  const { guideId } = Route.useParams();
  const guideIdNumber = Number(guideId);
  const [guideArticles, setGuideArticles] =
    useLocalStorageState<LocalGuideMail>(GUIDE_MAIL_STORAGE_KEY);

  const guideArticle = getGuideMails().find(
    (article) => article.articleId === guideIdNumber,
  );
  const isRead = guideArticles?.readMailIds?.includes(guideIdNumber) ?? false;

  const updateGuideStateAsRead = () => {
    setGuideArticles((prev) => {
      if (!prev) {
        return {
          createdAt: formatDate(new Date('2025-01-01')),
          readMailIds: [guideIdNumber],
        };
      }

      if (prev.readMailIds.includes(guideIdNumber)) {
        return prev;
      }

      return {
        ...prev,
        readMailIds: [...prev.readMailIds, guideIdNumber],
      };
    });
  };

  const { mutate: updateGuideAsRead } = useGuideAsReadMutation({
    onSuccess: () => {
      updateGuideStateAsRead();
      confirmRead('guide', guideIdNumber);
      trackPostHogEvent('guide_read_completed', { article_id: guideIdNumber });
    },
  });

  useScrollThreshold({
    enabled: !isRead && !!guideArticle,
    threshold: 70,
    throttleMs: 500,
    onTrigger: updateGuideAsRead,
  });

  if (!guideArticle) return null;

  return (
    <Container>
      {device !== 'pc' && (
        <MobileDetailHeader
          right={
            <ArticleFontSizeControl
              percentage={percentage}
              onSelect={selectFontSize}
            />
          }
        />
      )}

      <ArticleHeader
        title={guideArticle.title}
        newsletterCategory={guideArticle.newsletter.category}
        newsletterName={guideArticle.newsletter.name}
        arrivedDateTime={new Date(guideArticle.arrivedDateTime)}
        expectedReadTime={guideArticle.expectedReadTime}
      />
      <Divider />

      <GuideArticleBody
        isRead={isRead}
        articleId={guideIdNumber}
        fontSizePercentage={percentage}
      />

      <Spacing size={24} />
      <Divider />

      <ContentDescription>{t('detail.shareMessage')}</ContentDescription>

      <TodayUnreadArticlesSection articleId={guideIdNumber} />

      {device === 'pc' && (
        <FloatingActionPanel
          top="80vh"
          left="calc(50% - (350px + 90px))"
          actions={[
            {
              icon: null,
              content: (
                <ArticleFontSizeControl
                  percentage={percentage}
                  onSelect={selectFontSize}
                />
              ),
              ariaLabel: t('detail.actions.fontSize'),
            },
          ]}
        />
      )}
    </Container>
  );
}

const Container = styled.div`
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

const Divider = styled.div`
  width: 100%;
  height: 1px;

  background-color: ${({ theme }) => theme.colors.dividers};
`;

const ContentDescription = styled.p`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;
