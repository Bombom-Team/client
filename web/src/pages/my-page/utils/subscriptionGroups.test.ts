import { groupSubscriptions } from './subscriptionGroups';
import type { SubscribedNewsletterResponse } from '@/apis/members/members.api';

const createNewsletter = (
  newsletterId: number,
  overrides: Partial<SubscribedNewsletterResponse> = {},
): SubscribedNewsletterResponse => ({
  subscriptionId: newsletterId * 10,
  newsletterId,
  name: `뉴스레터 ${newsletterId}`,
  description: '',
  unsubscribeUrl: 'https://example.com/unsubscribe',
  status: 'SUBSCRIBED',
  newsletterPublicationStatus: 'ACTIVE',
  newsletterSource: 'EXTERNAL',
  ...overrides,
});

describe('groupSubscriptions', () => {
  it('구독 상태와 발행 상태에 따라 정해진 순서의 묶음으로 나눈다', () => {
    const groups = groupSubscriptions(
      [
        createNewsletter(1, { status: 'UNSUBSCRIBING' }),
        createNewsletter(2, { newsletterPublicationStatus: 'DISCONTINUED' }),
        createNewsletter(3),
        createNewsletter(4, { status: 'UNSUBSCRIBE_FAILED' }),
        createNewsletter(5, { newsletterPublicationStatus: 'SUSPENDED' }),
      ],
      new Map(),
    );

    expect(
      groups.map(({ key, newsletters }) => [
        key,
        newsletters.map(({ newsletterId }) => newsletterId),
      ]),
    ).toEqual([
      ['attention', [4]],
      ['subscribed', [3]],
      ['paused', [2, 5]],
      ['unsubscribing', [1]],
    ]);
  });

  it('구독 중 묶음은 보관함에 쌓인 수가 많은 순으로 정렬하고 집계에 없으면 0으로 본다', () => {
    const groups = groupSubscriptions(
      [createNewsletter(1), createNewsletter(2), createNewsletter(3)],
      new Map([
        [1, 3],
        [3, 12],
      ]),
    );

    expect(
      groups[0]?.newsletters.map(({ newsletterId }) => newsletterId),
    ).toEqual([3, 1, 2]);
  });

  it('해당하는 구독이 없는 묶음은 결과에서 뺀다', () => {
    const groups = groupSubscriptions([createNewsletter(1)], new Map());

    expect(groups.map(({ key }) => key)).toEqual(['subscribed']);
  });
});
