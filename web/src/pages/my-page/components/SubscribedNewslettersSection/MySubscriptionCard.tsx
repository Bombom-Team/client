import { Button } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import ImageWithFallback from '@/components/ImageWithFallback/ImageWithFallback';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { openExternalLink } from '@/utils/externalLink';
import type { SubscribedNewsletterResponse } from '@/apis/members/members.api';

interface MySubscriptionCardProps {
  newsletter: SubscribedNewsletterResponse;
  onUnsubscribeRequest: (id: number) => void;
  onRemoveRequest: (id: number) => void;
}

const MySubscriptionCard = ({
  newsletter,
  onUnsubscribeRequest,
  onRemoveRequest,
}: MySubscriptionCardProps) => {
  const { t } = useTranslation();
  const [isUrlVisited, setIsUrlVisited] = useState(false);

  const handleExternalLinkClick = () => {
    if (newsletter.unsubscribeUrl) {
      trackPostHogEvent('unsubscribe_external_clicked', {
        newsletter_id: newsletter.newsletterId,
      });
      openExternalLink(newsletter.unsubscribeUrl);
      setIsUrlVisited(true);
    }
  };

  const renderActionButton = () => {
    switch (newsletter.status) {
      case 'UNSUBSCRIBING':
        return (
          <ActionButton variant="filled" disabled>
            {t('my.subscriptions.unsubscribing')}
          </ActionButton>
        );

      case 'UNSUBSCRIBE_FAILED':
        if (!isUrlVisited) {
          return (
            <ActionButton variant="filled" onClick={handleExternalLinkClick}>
              {t('my.subscriptions.unsubscribeManually')}
            </ActionButton>
          );
        }
        return (
          <ActionButton
            variant="filled"
            onClick={() => onRemoveRequest(newsletter.subscriptionId)}
          >
            {t('my.subscriptions.removeFromList')}
          </ActionButton>
        );

      case 'SUBSCRIBED':
      default:
        // unsubscribeUrl이 없을 경우 (구독 취소 미지원)
        if (!newsletter.unsubscribeUrl) {
          return (
            <UnsubscribeInfoText>
              {t('my.subscriptions.unsubscribeUnsupported')}
            </UnsubscribeInfoText>
          );
        }

        return (
          <ActionButton
            variant="filled"
            onClick={() => onUnsubscribeRequest(newsletter.subscriptionId)}
          >
            {t('my.subscriptions.unsubscribe')}
          </ActionButton>
        );
    }
  };

  return (
    <Container>
      <NewsletterContent>
        <NewsletterImage
          src={newsletter.imageUrl ?? ''}
          alt={newsletter.name}
          width={60}
          height={60}
        />
        <NewsletterInfo>
          <NewsletterName>{newsletter.name}</NewsletterName>
          <NewsletterDescription>
            {newsletter.description}
          </NewsletterDescription>
        </NewsletterInfo>
      </NewsletterContent>
      <ActionWrapper>{renderActionButton()}</ActionWrapper>
    </Container>
  );
};

export default MySubscriptionCard;

const Container = styled.div`
  padding: 16px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 12px;

  display: flex;
  gap: 12px;
  flex-direction: column;

  background: ${({ theme }) => theme.colors.white};

  transition: all 0.2s ease-in-out;
`;

const NewsletterContent = styled.div`
  min-height: 72px;

  display: flex;
  gap: 12px;
  justify-content: center;
`;

const NewsletterImage = styled(ImageWithFallback)`
  width: 60px;
  height: 60px;
  border-radius: 8px;

  flex-shrink: 0;

  object-fit: cover;
`;

const NewsletterInfo = styled.div`
  overflow: hidden;

  display: flex;
  gap: 4px;
  flex: 1;
  flex-direction: column;
`;

const NewsletterName = styled.h3`
  overflow: hidden;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6SemiBold};
  white-space: nowrap;

  text-overflow: ellipsis;
`;

const NewsletterDescription = styled.p`
  overflow: hidden;

  display: -webkit-box;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};

  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
`;

const ActionWrapper = styled.div`
  display: flex;
  justify-content: flex-end;
`;

const UnsubscribeInfoText = styled.p`
  padding: 6px 10px;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};
  text-align: center;
`;

const ActionButton = styled(Button)`
  padding: 6px 10px;
  border-radius: 8px;

  font: ${({ theme }) => theme.fonts.t3Regular};

  &:disabled {
    color: ${({ theme }) => theme.colors.textSecondary};
    opacity: 1;
  }
`;
