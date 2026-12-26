import { useTranslation } from 'react-i18next';
import SubscriptionListItem from './SubscriptionListItem';
import SubscriptionStats from './SubscriptionStats';
import SubscriptionTrailingLabel from './SubscriptionTrailingLabel';
import { trackCardClick } from '@/libs/posthog/exposure';
import type { SubscribedNewsletterResponse } from '@/apis/members/members.api';

interface MySubscriptionCardProps {
  newsletter: SubscribedNewsletterResponse;
  articleCount: number;
  highlightCount: number;
}

const MySubscriptionCard = ({
  newsletter,
  articleCount,
  highlightCount,
}: MySubscriptionCardProps) => {
  const { t } = useTranslation();
  const { newsletterId, name, status } = newsletter;
  const isManualRequired = status === 'UNSUBSCRIBE_FAILED';

  const renderTrailing = () => {
    if (isManualRequired)
      return (
        <SubscriptionTrailingLabel isAttention>
          {t('my.subscriptions.unsubscribeManually')}
        </SubscriptionTrailingLabel>
      );
    if (status === 'UNSUBSCRIBING') return null;
    return (
      <SubscriptionTrailingLabel>
        {t('my.subscriptions.manage')}
      </SubscriptionTrailingLabel>
    );
  };

  return (
    <SubscriptionListItem
      newsletterId={newsletterId}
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
      onClick={() =>
        trackCardClick('newsletter_clicked', {
          newsletter_id: newsletterId,
          section: 'subscriptions',
        })
      }
    />
  );
};

export default MySubscriptionCard;
