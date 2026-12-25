import { useTranslation } from 'react-i18next';
import SubscriptionActionButton from './SubscriptionActionButton';
import SubscriptionListItem from './SubscriptionListItem';
import type { SubscribedNewsletterResponse } from '@/apis/members/members.api';

interface MySubscriptionCardProps {
  newsletter: SubscribedNewsletterResponse;
  onUnsubscribeRequest: (id: number) => void;
  onManualUnsubscribeRequest: (id: number) => void;
}

const MySubscriptionCard = ({
  newsletter,
  onUnsubscribeRequest,
  onManualUnsubscribeRequest,
}: MySubscriptionCardProps) => {
  const { t } = useTranslation();
  const { subscriptionId, status, unsubscribeUrl } = newsletter;

  const getSubtitle = () => {
    // 봄봄이 대신 취소하지 못해 사용자가 직접 마무리해야 하는 경우
    if (status === 'UNSUBSCRIBE_FAILED')
      return t('my.subscriptions.manualRequired');
    if (status === 'SUBSCRIBED' && !unsubscribeUrl)
      return t('my.subscriptions.unsubscribeUnsupported');
    return undefined;
  };

  const renderAction = () => {
    if (status === 'UNSUBSCRIBING') {
      return (
        <SubscriptionActionButton disabled>
          {t('my.subscriptions.unsubscribing')}
        </SubscriptionActionButton>
      );
    }

    if (status === 'UNSUBSCRIBE_FAILED') {
      return (
        <SubscriptionActionButton
          tone="accent"
          onClick={() => onManualUnsubscribeRequest(subscriptionId)}
        >
          {t('my.subscriptions.unsubscribeManually')}
        </SubscriptionActionButton>
      );
    }

    // 취소 링크가 없으면 봄봄에서 취소할 수 없어 버튼을 두지 않는다
    if (!unsubscribeUrl) return null;

    return (
      <SubscriptionActionButton
        onClick={() => onUnsubscribeRequest(subscriptionId)}
      >
        {t('my.subscriptions.unsubscribe')}
      </SubscriptionActionButton>
    );
  };

  return (
    <SubscriptionListItem
      imageUrl={newsletter.imageUrl}
      name={newsletter.name}
      subtitle={getSubtitle()}
      actions={renderAction()}
    />
  );
};

export default MySubscriptionCard;
