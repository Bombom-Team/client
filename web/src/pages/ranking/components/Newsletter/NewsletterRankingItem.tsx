import styled from '@emotion/styled';
import { createLink } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import RankMovement from '../RankMovement';
import ImageWithFallback from '@/components/ImageWithFallback/ImageWithFallback';
import { MAEIL_MAIL_URL } from '@/constants/newsletter';
import { useNewsletterCategoryName } from '@/hooks/useNewsletterCategoryName';
import { observeExposure, trackCardClick } from '@/libs/posthog/exposure';
import { createSlug } from '@/utils/url';
import type { NewsletterRankItem } from '@/apis/newsletters/newsletters.api';

const HIGHLIGHTED_RANK = 3;

interface NewsletterRankingItemProps {
  newsletter: NewsletterRankItem;
  onSubscribe: (newsletter: NewsletterRankItem) => void;
}

// 순위만 보여 주고 구독자 수와 열독률 수치는 적지 않는다.
const NewsletterRankingItem = ({
  newsletter,
  onSubscribe,
}: NewsletterRankingItemProps) => {
  const { t } = useTranslation();
  const getCategoryName = useNewsletterCategoryName();
  const {
    newsletterId,
    name,
    imageUrl,
    category,
    source,
    rank,
    rankChange,
    isNew,
    isSubscribed,
  } = newsletter;
  const trackingFields = {
    newsletter_id: newsletterId,
    position: rank,
    section: 'ranking' as const,
  };
  const id = String(newsletterId);

  const content = (
    <>
      <Logo src={imageUrl} alt="" />
      <TextWrapper>
        <Name>{name}</Name>
        <Category>{getCategoryName(category)}</Category>
      </TextWrapper>
    </>
  );
  const handleCardClick = () =>
    trackCardClick('newsletter_clicked', trackingFields);

  return (
    <Container ref={observeExposure('newsletter_impression', trackingFields)}>
      <RankWrapper>
        <Rank highlighted={rank <= HIGHLIGHTED_RANK}>{rank}</Rank>
        <RankMovement rankChange={rankChange} isNew={isNew} />
      </RankWrapper>
      {source === 'MAEIL_MAIL' ? (
        <NewsletterAnchor href={MAEIL_MAIL_URL} onClick={handleCardClick}>
          {content}
        </NewsletterAnchor>
      ) : (
        <NewsletterLink
          to="/newsletters/$newsletterId/$name"
          params={{ newsletterId: id, name: createSlug(name, id) }}
          onClick={handleCardClick}
        >
          {content}
        </NewsletterLink>
      )}
      <SubscribeButton
        type="button"
        disabled={isSubscribed}
        aria-label={t(
          isSubscribed
            ? 'ranking.newsletter.subscribedLabel'
            : 'ranking.newsletter.subscribeLabel',
          { name },
        )}
        onClick={() => onSubscribe(newsletter)}
      >
        {isSubscribed
          ? t('ranking.newsletter.subscribed')
          : t('ranking.newsletter.subscribe')}
      </SubscribeButton>
    </Container>
  );
};

export default NewsletterRankingItem;

const Container = styled.li`
  min-height: 60px;
  padding: 8px 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};

  display: flex;
  gap: 12px;
  align-items: center;
`;

const RankWrapper = styled.div`
  min-width: 28px;

  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  align-items: center;
`;

const Rank = styled.span<{ highlighted: boolean }>`
  color: ${({ highlighted, theme }) =>
    highlighted ? theme.colors.primaryDark : theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Bold};
`;

const NewsletterAnchor = styled.a`
  min-width: 0;

  display: flex;
  gap: 12px;
  flex: 1;
  align-items: center;

  color: inherit;

  text-decoration: none;
`;

const NewsletterLink = createLink(NewsletterAnchor);

const Logo = styled(ImageWithFallback)`
  width: 44px;
  height: 44px;
  border: 1px solid ${({ theme }) => theme.colors.dividers};
  border-radius: 12px;

  flex-shrink: 0;

  background: ${({ theme }) => theme.colors.white};

  object-fit: cover;
`;

const TextWrapper = styled.div`
  min-width: 0;

  display: flex;
  gap: 2px;
  flex: 1;
  flex-direction: column;
`;

const Name = styled.p`
  overflow: hidden;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Bold};
  white-space: nowrap;

  text-overflow: ellipsis;
`;

const Category = styled.p`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;

const SubscribeButton = styled.button`
  min-height: 32px;
  padding: 4px 12px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 16px;

  flex-shrink: 0;

  background: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t3Bold};
  white-space: nowrap;

  cursor: pointer;

  &:disabled {
    background: ${({ theme }) => theme.colors.primaryInfo};
    color: ${({ theme }) => theme.colors.primaryDark};

    border-color: transparent;

    cursor: default;
  }
`;
