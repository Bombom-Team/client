import styled from '@emotion/styled';
import { createLink } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import ImageWithFallback from '@/components/ImageWithFallback/ImageWithFallback';
import { useNewsletterCategoryName } from '@/hooks/useNewsletterCategoryName';
import { trackEvent } from '@/libs/googleAnalytics/gaEvents';
import { observeExposure, trackCardClick } from '@/libs/posthog/exposure';
import { createSlug } from '@/utils/url';
import type { Newsletter } from '@/types/newsletter';

interface SimilarNewsletterCardProps {
  newsletter: Newsletter;
}

const SimilarNewsletterCard = ({ newsletter }: SimilarNewsletterCardProps) => {
  const { t } = useTranslation();
  const getCategoryName = useNewsletterCategoryName();
  const newsletterId = String(newsletter.newsletterId);

  const handleClick = () => {
    trackCardClick('newsletter_clicked', {
      newsletter_id: Number(newsletterId),
      section: 'similar',
    });
    trackEvent({
      category: 'Newsletter',
      action: '비슷한 뉴스레터 카드 클릭',
      label: newsletter.name,
    });
  };

  return (
    <Container
      ref={observeExposure('newsletter_impression', {
        newsletter_id: Number(newsletterId),
        section: 'similar',
      })}
      to="/newsletters/$newsletterId/$name"
      params={{
        newsletterId,
        name: createSlug(newsletter.name, newsletterId),
      }}
      onClick={handleClick}
    >
      <Thumbnail
        src={newsletter.imageUrl ?? ''}
        alt={t('newsletterDetail.imageAlt', { name: newsletter.name })}
      />
      <TextBox>
        <Name>{newsletter.name}</Name>
        <Meta>{getCategoryName(newsletter.category)}</Meta>
      </TextBox>
    </Container>
  );
};

export default SimilarNewsletterCard;

const ContainerAnchor = styled.a`
  width: 100%;
  padding: 12px 0;

  display: flex;
  gap: 12px;
  align-items: center;

  background: transparent;
  text-align: left;

  cursor: pointer;

  transition: background-color 0.2s ease-in-out;

  &:hover {
    background-color: ${({ theme }) => theme.colors.backgroundHover};
  }
`;

const Container = createLink(ContainerAnchor);

const Thumbnail = styled(ImageWithFallback)`
  width: 48px;
  height: 48px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 8px;

  flex-shrink: 0;

  object-fit: cover;
`;

const TextBox = styled.div`
  min-width: 0;

  display: flex;
  gap: 4px;
  flex-direction: column;
`;

const Name = styled.span`
  overflow: hidden;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Regular};
  white-space: nowrap;

  text-overflow: ellipsis;
`;

const Meta = styled.span`
  overflow: hidden;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Regular};
  white-space: nowrap;

  text-overflow: ellipsis;
`;
