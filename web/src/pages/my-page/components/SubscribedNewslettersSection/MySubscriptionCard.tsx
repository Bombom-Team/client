import { useTranslation } from 'react-i18next';
import SubscriptionListItem from './SubscriptionListItem';
import SubscriptionRowButton from './SubscriptionRowButton';
import SubscriptionStats from './SubscriptionStats';
import type { SubscribedNewsletterResponse } from '@/apis/members/members.api';

interface MySubscriptionCardProps {
  newsletter: SubscribedNewsletterResponse;
  articleCount: number;
  highlightCount: number;
  onOpen: (subscriptionId: number) => void;
  onUnsubscribe: (subscriptionId: number) => void;
  onManualUnsubscribe: (subscriptionId: number) => void;
}

const MySubscriptionCard = ({
  newsletter,
  articleCount,
  highlightCount,
  onOpen,
  onUnsubscribe,
  onManualUnsubscribe,
}: MySubscriptionCardProps) => {
  const { t } = useTranslation();
  const { subscriptionId, name, status, unsubscribeUrl } = newsletter;
  const isManualRequired = status === 'UNSUBSCRIBE_FAILED';

  const renderTrailing = () => {
    if (isManualRequired)
      return (
        <SubscriptionRowButton
          label={t('my.subscriptions.unsubscribeManually')}
          newsletterName={name}
          isAttention
          onClick={() => onManualUnsubscribe(subscriptionId)}
        />
      );
    if (status === 'UNSUBSCRIBING') return null;
    return (
      <SubscriptionRowButton
        label={t('my.subscriptions.unsubscribe')}
        newsletterName={name}
        // 취소 링크가 없으면 봄봄에서 취소할 수 없어, 시트에서 직접 취소하는 방법을 안내한다
        onClick={() =>
          unsubscribeUrl
            ? onUnsubscribe(subscriptionId)
            : onOpen(subscriptionId)
        }
      />
    );
  };

  return (
    <SubscriptionListItem
      imageUrl={newsletter.imageUrl}
      name={name}
      subtitle={isManualRequired && t('my.subscriptions.manualRequired')}
      meta={
        status !== 'UNSUBSCRIBING' && (
          <SubscriptionStats
            articleCount={articleCount}
            highlightCount={highlightCount}
          />
        )
      }
      trailing={renderTrailing()}
      onClick={() => onOpen(subscriptionId)}
    />
  );
};

export default MySubscriptionCard;
