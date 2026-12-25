import type { SubscriptionGroupKey } from '../types/subscribeNewsletters';
import type { SubscribedNewsletterResponse } from '@/apis/members/members.api';

export const SUBSCRIPTION_GROUP_ORDER: SubscriptionGroupKey[] = [
  'attention',
  'subscribed',
  'paused',
  'unsubscribing',
];

// 정리할 후보를 먼저 보도록 보관함에 많이 쌓인 뉴스레터를 위로 올리는 묶음
const SORTED_BY_ARTICLE_COUNT = new Set<SubscriptionGroupKey>([
  'subscribed',
  'paused',
]);

export interface SubscriptionGroup {
  key: SubscriptionGroupKey;
  newsletters: SubscribedNewsletterResponse[];
}

export const getSubscriptionGroupKey = ({
  status,
  newsletterPublicationStatus,
}: SubscribedNewsletterResponse): SubscriptionGroupKey => {
  // 봄봄이 대신 취소하지 못해 사용자가 직접 마무리해야 하는 구독
  if (status === 'UNSUBSCRIBE_FAILED') return 'attention';
  if (status === 'UNSUBSCRIBING') return 'unsubscribing';
  if (newsletterPublicationStatus !== 'ACTIVE') return 'paused';
  return 'subscribed';
};

export const groupSubscriptions = (
  newsletters: SubscribedNewsletterResponse[],
  articleCounts: Map<number, number>,
): SubscriptionGroup[] => {
  const getArticleCount = (newsletter: SubscribedNewsletterResponse) =>
    articleCounts.get(newsletter.newsletterId) ?? 0;

  return SUBSCRIPTION_GROUP_ORDER.map((key) => {
    const grouped = newsletters.filter(
      (newsletter) => getSubscriptionGroupKey(newsletter) === key,
    );
    return {
      key,
      newsletters: SORTED_BY_ARTICLE_COUNT.has(key)
        ? [...grouped].sort((a, b) => getArticleCount(b) - getArticleCount(a))
        : grouped,
    };
  }).filter(({ newsletters: grouped }) => grouped.length > 0);
};
