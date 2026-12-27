import { createPostHogFilter } from './privacy';

const ANONYMOUS_ID = '019f0000-1234-7000-8000-0123456789ab';
const BUTTON = 'button:nth-child="1"nth-of-type="1"';
const capture = (event: string, path?: string, extra = {}) => {
  const filter = createPostHogFilter(() => path);

  return filter({
    uuid: ANONYMOUS_ID,
    event,
    $set: { email: 'private' },
    $set_once: { $initial_referrer: 'private' },
    properties: {
      distinct_id: ANONYMOUS_ID,
      token: 'test-token',
      $current_url:
        'https://www.bombom.news/newsletters/1/private?q=private#private',
      $title: 'private',
      $referrer: 'private',
      $event_type: 'click',
      $el_text: 'private',
      $elements: [{ attr__href: 'private' }],
      $elements_chain: BUTTON,
      ...extra,
    },
  });
};

describe('PostHog 전송 필터', () => {
  it.each(['$pageview', '$pageleave', '$autocapture'])(
    '%s 이벤트를 전송하면 화면 경로만 남기고 개인 정보를 제거한다',
    (event) => {
      const path = '/newsletters/$newsletterId/$name';
      const result = capture(event, path);
      expect(result?.properties.$pathname).toBe(path);
      expect(result?.properties.$current_url).toBe(
        window.location.origin + path,
      );
      expect(JSON.stringify(result)).not.toContain('private');
    },
  );

  it('클릭을 수집하면 표준 태그와 위치만 남긴다', () => {
    const result = capture('$autocapture', '/today', {
      $elements_chain: BUTTON + ';div:attr__title="private"',
    });
    expect(result?.properties.$elements_chain).toBe(BUTTON);
  });

  it.each([
    '/memo',
    '/my/profile',
    '/my/rewards',
    '/support/inquiry/$roomId',
    undefined,
  ])('%s 화면을 클릭하면 수집하지 않는다', (path) => {
    expect(capture('$autocapture', path)).toBeNull();
  });

  it('입력 변경이나 등록하지 않은 이벤트가 발생하면 전송하지 않는다', () => {
    expect(capture('$autocapture', '/', { $event_type: 'change' })).toBeNull();
    expect(capture('$identify', '/')).toBeNull();
    expect(
      capture('$pageview', '/', { distinct_id: 'private@example.com' }),
    ).toBeNull();
  });

  it('회원 식별 시 익명 방문을 연결하고 프로필은 제거한다', () => {
    const result = capture('$identify', '/', {
      distinct_id: '1234',
      $anon_distinct_id: ANONYMOUS_ID,
      email: 'private',
    });
    expect(result?.properties).toMatchObject({
      distinct_id: '1234',
      $anon_distinct_id: ANONYMOUS_ID,
      $process_person_profile: true,
    });
    expect(JSON.stringify(result)).not.toContain('private');
    expect(
      capture('$identify', '/', {
        distinct_id: '1234',
        $anon_distinct_id: '5678',
      }),
    ).toBeNull();
  });

  it('로그인 후 클릭하면 회원 ID를 유지한다', () => {
    const result = capture('$autocapture', '/', { distinct_id: '1234' });
    expect(result?.properties.distinct_id).toBe('1234');
  });

  it('등록하지 않은 필드와 유효하지 않은 이벤트는 전송하지 않는다', () => {
    const result = capture('article_read_completed', '/articles/$articleId', {
      article_id: 7,
      title: 'private',
    });
    expect(result?.properties).toMatchObject({
      article_id: 7,
      surface: 'web',
      platform: 'web',
      screen: '/articles/$articleId',
      is_logged_in: false,
    });
    expect(JSON.stringify(result)).not.toContain('private');
    expect(
      capture('article_read_completed', '/', { article_id: -1 }),
    ).toBeNull();
    expect(capture('sign_up', '/', { method: 'private' })).toBeNull();
    expect(capture('constructor', '/')).toBeNull();
  });

  it('가입과 읽기 완료를 전송하면 허용한 속성을 유지한다', () => {
    expect(
      capture('sign_up', '/', { method: 'oauth' })?.properties.method,
    ).toBe('oauth');
    expect(
      capture('article_read_completed', '/', { article_id: 7 })?.properties
        .article_id,
    ).toBe(7);
  });

  it('등록한 실험 플래그가 노출되면 플래그 이름과 variant만 남긴다', () => {
    const result = capture('$feature_flag_called', '/my/', {
      $feature_flag: 'my-page-reading-activity-menu',
      $feature_flag_response: 'test',
      $feature_flag_payload: 'private',
    });
    expect(result?.properties).toMatchObject({
      $feature_flag: 'my-page-reading-activity-menu',
      $feature_flag_response: 'test',
      '$feature/my-page-reading-activity-menu': 'test',
    });
    expect(JSON.stringify(result)).not.toContain('private');
  });

  it.each([
    ['등록하지 않은 플래그', 'unknown-flag', 'test'],
    ['등록하지 않은 variant', 'my-page-reading-activity-menu', 'other'],
    ['실험에서 빠진 회원', 'my-page-reading-activity-menu', false],
  ])('%s의 노출 기록은 전송하지 않는다', (_, flag, response) => {
    expect(
      capture('$feature_flag_called', '/my/', {
        $feature_flag: flag,
        $feature_flag_response: response,
      }),
    ).toBeNull();
  });

  it('마이페이지 메뉴에서 이동하면 메뉴 위치와 목적지를 유지한다', () => {
    const result = capture('navigation_clicked', '/my/', {
      section: 'support',
      location: 'menu',
      trigger: 'link',
    });
    expect(result?.properties).toMatchObject({
      section: 'support',
      location: 'menu',
      trigger: 'link',
    });
    expect(
      capture('navigation_clicked', '/today', {
        section: 'my_page',
        location: 'navigation',
      })?.properties.section,
    ).toBe('my_page');
  });
});
