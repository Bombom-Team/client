import { getVisit } from './context';
import { trackPostHogEvent } from './posthog';
import { createPostHogFilter } from './privacy';
import { trackOnce, trackVisit } from './visit';

jest.mock('./posthog', () => ({ trackPostHogEvent: jest.fn() }));

const getEventCalls = (name: string) =>
  jest.mocked(trackPostHogEvent).mock.calls.filter(([event]) => event === name);

describe('화면 방문 기록', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    trackVisit('/blog', `/blog/${Math.random()}`);
    jest.clearAllMocks();
  });

  it('첫 배너가 바뀌면 새 배너의 노출도 방문당 한 번 센다', () => {
    const slot = { section: 'banner', position: 1 } as const;
    trackOnce('banner_impression', { ...slot, banner_id: 'blog' });
    trackOnce('banner_impression', { ...slot, banner_id: 'recap' });
    trackOnce('banner_impression', { ...slot, banner_id: 'recap' });

    expect(getEventCalls('banner_impression')).toMatchObject([
      ['banner_impression', { banner_id: 'blog' }],
      ['banner_impression', { banner_id: 'recap' }],
    ]);
  });

  it('같은 주소에서 다시 호출하면 화면 조회를 한 번만 센다', () => {
    trackVisit('/today', '/today');
    trackVisit('/today', '/today');

    expect(getEventCalls('screen_viewed')).toHaveLength(1);
  });

  it('개수만 바뀌면 다시 세지 않고 화면을 다시 방문하면 센다', () => {
    trackVisit('/today', '/today');
    trackOnce('today_viewed', { count: 1, unread_count: 1 });
    trackOnce('today_viewed', { count: 2, unread_count: 0 });
    expect(getEventCalls('today_viewed')).toHaveLength(1);

    trackVisit('/memo', '/memo');
    trackVisit('/today', '/today');
    trackOnce('today_viewed', { count: 2 });
    expect(getEventCalls('today_viewed')).toHaveLength(2);
  });

  it('화면을 떠난 뒤 보내도 방문 ID가 있으면 원래 화면으로 남긴다', () => {
    trackVisit('/articles/$articleId', '/articles/7');
    const articleVisitId = getVisit()?.id;
    trackVisit('/today', '/today');
    const filter = createPostHogFilter(() => '/today');
    const send = (view_id?: string) =>
      filter({
        uuid: '019f0000-1234-7000-8000-0123456789ab',
        event: 'article_read_completed',
        properties: {
          distinct_id: '1234',
          $current_url: 'https://www.bombom.news/today',
          article_id: 7,
          view_id,
        },
      })?.properties;

    expect(send(articleVisitId)).toMatchObject({
      screen: '/articles/$articleId',
      view_id: articleVisitId,
    });
    expect(send('unknown')).toMatchObject({ screen: '/today' });
  });
});
