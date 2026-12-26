import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import SubscriptionListItem from './SubscriptionListItem';
import SubscriptionStats from './SubscriptionStats';
import SubscriptionTrailingLabel from './SubscriptionTrailingLabel';
import { queries } from '@/apis/queries';
import { trackCardClick } from '@/libs/posthog/exposure';
import type { SubscribedNewsletterResponse } from '@/apis/members/members.api';

interface MaeilMailSubscriptionCardProps {
  newsletter: SubscribedNewsletterResponse;
  articleCount: number;
  highlightCount: number;
}

// 매일메일은 구독 분야를 이름 아래에 보여 준다
const MaeilMailSubscriptionCard = ({
  newsletter,
  articleCount,
  highlightCount,
}: MaeilMailSubscriptionCardProps) => {
  const { t } = useTranslation();
  const { data: subscription } = useQuery(
    queries.nativeMaeilMailSubscription(),
  );

  const trackLabels = subscription?.tracks
    .map((track) => t(`my.maeilMail.tracks.${track}`))
    .join(', ');

  return (
    <SubscriptionListItem
      newsletterId={newsletter.newsletterId}
      imageUrl={newsletter.imageUrl}
      name={newsletter.name}
      subtitle={trackLabels}
      meta={
        <SubscriptionStats
          articleCount={articleCount}
          highlightCount={highlightCount}
        />
      }
      trailing={
        <SubscriptionTrailingLabel>
          {t('my.subscriptions.manage')}
        </SubscriptionTrailingLabel>
      }
      onClick={() =>
        trackCardClick('newsletter_clicked', {
          newsletter_id: newsletter.newsletterId,
          section: 'subscriptions',
        })
      }
    />
  );
};

export default MaeilMailSubscriptionCard;
