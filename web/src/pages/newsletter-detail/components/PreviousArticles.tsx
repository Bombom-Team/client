import { theme } from '@bombom/shared';
import styled from '@emotion/styled';
import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import PreviousArticleListItem from './PreviousArticleListItem';
import { trackEvent } from '@/libs/googleAnalytics/gaEvents';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { openExternalLink } from '@/utils/externalLink';
import type { GetPreviousArticlesResponse } from '@/apis/previousArticles/previousArticles.api';
import sadBom from '#/assets/avif/sad-bom.avif';
import subscribeBom from '#/assets/avif/subscribe-bom.avif';
import OpenIcon from '#/assets/svg/open.svg';

interface PreviousArticlesProps {
  newsletterSubscribeUrl: string;
  newsletterName: string;
  previousArticles?: GetPreviousArticlesResponse | null;
  previousNewsletterUrl?: string;
  isMobile: boolean;
}

const PreviousArticles = ({
  newsletterSubscribeUrl,
  newsletterName,
  previousArticles,
  previousNewsletterUrl,
  isMobile,
}: PreviousArticlesProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const handlePreviousButtonClick = () => {
    trackPostHogEvent('newsletter_archive_clicked', {});
    if (!previousNewsletterUrl) return;
    trackEvent({
      category: 'Newsletter',
      action: '지난 소식 보러가기 버튼 클릭',
      label: newsletterName,
    });
    openExternalLink(previousNewsletterUrl);
  };

  if (previousArticles?.length) {
    return previousArticles.map((article) => (
      <PreviousArticleListItem
        key={article.articleId}
        title={article.title}
        contentsSummary={article.contentsSummary}
        expectedReadTime={article.expectedReadTime}
        onClick={() =>
          navigate({
            to: '/articles/previous/$articleId',
            params: { articleId: String(article.articleId) },
            state: {
              subscribeUrl: newsletterSubscribeUrl,
            },
          })
        }
      />
    ));
  }

  if (previousNewsletterUrl) {
    return (
      <Container>
        <ImageWrapper isMobile={isMobile}>
          <img width={isMobile ? 130 : 180} src={subscribeBom} alt="empty" />
        </ImageWrapper>
        <OpenSubscribeButton onClick={handlePreviousButtonClick}>
          {t('newsletterDetail.openPrevious')}
          <OpenIcon fill={theme.colors.primaryBomBom} width={16} height={16} />
        </OpenSubscribeButton>
      </Container>
    );
  }

  return (
    <Container>
      <img width={isMobile ? 160 : 200} src={sadBom} alt="empty" />
      {t('newsletterDetail.noPrevious')}
    </Container>
  );
};

export default PreviousArticles;

const Container = styled.div`
  position: relative;
  padding: 48px 0;

  display: flex;
  gap: 8px;
  flex-direction: column;
  align-items: center;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t6Bold};
`;

const OpenSubscribeButton = styled.button`
  width: fit-content;
  margin-bottom: 100px;
  padding: 8px 16px;
  border: 1px solid ${({ theme }) => theme.colors.primaryBomBom};
  border-radius: 16px;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.primaryBomBom};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const ImageWrapper = styled.div<{ isMobile: boolean }>`
  position: absolute;
  top: ${({ isMobile }) => (isMobile ? '20px' : '0')};
  left: calc(50% + 40px);

  pointer-events: none;
`;
