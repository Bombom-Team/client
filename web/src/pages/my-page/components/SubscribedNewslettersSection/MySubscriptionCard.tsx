import { Button } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import SubscriptionListItem from './SubscriptionListItem';
import SubscriptionMoreButton from './SubscriptionMoreButton';
import SubscriptionStats from './SubscriptionStats';
import { trackCardClick } from '@/libs/posthog/exposure';
import type { SubscribedNewsletterResponse } from '@/apis/members/members.api';

interface MySubscriptionCardProps {
  newsletter: SubscribedNewsletterResponse;
  articleCount: number;
  highlightCount: number;
  onUnsubscribeRequest: (id: number) => void;
  onManualUnsubscribeRequest: (id: number) => void;
  onUnsupportedRequest: () => void;
}

const MySubscriptionCard = ({
  newsletter,
  articleCount,
  highlightCount,
  onUnsubscribeRequest,
  onManualUnsubscribeRequest,
  onUnsupportedRequest,
}: MySubscriptionCardProps) => {
  const { t } = useTranslation();
  const { subscriptionId, newsletterId, name, status, unsubscribeUrl } =
    newsletter;

  const renderAction = () => {
    // 봄봄이 대신 취소하지 못해 사용자가 직접 마무리해야 하는 동작만 버튼으로 드러낸다
    if (status === 'UNSUBSCRIBE_FAILED') {
      return (
        <ManualButton
          variant="filled"
          onClick={() => onManualUnsubscribeRequest(subscriptionId)}
        >
          {t('my.subscriptions.unsubscribeManually')}
        </ManualButton>
      );
    }

    if (status === 'UNSUBSCRIBING') return null;

    return (
      <SubscriptionMoreButton
        label={t('my.subscriptions.manage', { name })}
        onClick={() =>
          unsubscribeUrl
            ? onUnsubscribeRequest(subscriptionId)
            : onUnsupportedRequest()
        }
      />
    );
  };

  return (
    <SubscriptionListItem
      newsletterId={newsletterId}
      imageUrl={newsletter.imageUrl}
      name={name}
      subtitle={
        status === 'UNSUBSCRIBE_FAILED' && t('my.subscriptions.manualRequired')
      }
      meta={
        status !== 'UNSUBSCRIBING' && (
          <SubscriptionStats
            articleCount={articleCount}
            highlightCount={highlightCount}
          />
        )
      }
      action={renderAction()}
      onNavigate={() =>
        trackCardClick('newsletter_clicked', {
          newsletter_id: newsletterId,
          section: 'subscriptions',
        })
      }
    />
  );
};

export default MySubscriptionCard;

const ManualButton = styled(Button)`
  padding: 6px 12px;
  border-radius: 8px;

  font: ${({ theme }) => theme.fonts.t4SemiBold};
  white-space: nowrap;
`;
