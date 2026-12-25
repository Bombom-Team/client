import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import SubscriptionListItem from './SubscriptionListItem';
import SubscriptionStats from './SubscriptionStats';
import type { SubscribedNewsletterResponse } from '@/apis/members/members.api';

interface MySubscriptionCardProps {
  newsletter: SubscribedNewsletterResponse;
  articleCount: number;
  highlightCount: number;
  onUnsubscribeRequest: (id: number) => void;
  onManualUnsubscribeRequest: (id: number) => void;
}

const MySubscriptionCard = ({
  newsletter,
  articleCount,
  highlightCount,
  onUnsubscribeRequest,
  onManualUnsubscribeRequest,
}: MySubscriptionCardProps) => {
  const { t } = useTranslation();
  const { subscriptionId, status, unsubscribeUrl } = newsletter;
  const isManualRequired = status === 'UNSUBSCRIBE_FAILED';

  const getSubtitle = () => {
    // 봄봄이 대신 취소하지 못해 사용자가 직접 마무리해야 하는 경우
    if (isManualRequired)
      return (
        <>
          <AttentionDot aria-hidden />
          {t('my.subscriptions.manualRequired')}
        </>
      );
    if (status === 'SUBSCRIBED' && !unsubscribeUrl)
      return t('my.subscriptions.unsubscribeUnsupported');
    return undefined;
  };

  // 취소 중이거나 취소 링크가 없으면 할 수 있는 동작이 없어 줄을 누를 수 없게 둔다
  const getClickHandler = () => {
    if (isManualRequired)
      return () => onManualUnsubscribeRequest(subscriptionId);
    if (status === 'SUBSCRIBED' && unsubscribeUrl)
      return () => onUnsubscribeRequest(subscriptionId);
    return undefined;
  };

  return (
    <SubscriptionListItem
      imageUrl={newsletter.imageUrl}
      name={newsletter.name}
      subtitle={getSubtitle()}
      meta={
        status !== 'UNSUBSCRIBING' && (
          <SubscriptionStats
            articleCount={articleCount}
            highlightCount={highlightCount}
          />
        )
      }
      onClick={getClickHandler()}
    />
  );
};

export default MySubscriptionCard;

const AttentionDot = styled.span`
  width: 6px;
  height: 6px;
  border-radius: 50%;

  flex-shrink: 0;

  background-color: ${({ theme }) => theme.colors.primaryBomBom};
`;
