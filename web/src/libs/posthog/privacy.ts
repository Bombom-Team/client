import type { BeforeSendFn } from 'posthog-js';

type ResolveRoute = (pathname: string) => string | undefined;

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const getAnonymousId = (value: unknown) =>
  typeof value === 'string' && UUID_PATTERN.test(value) ? value : undefined;

// SDK가 직렬화한 요소 경로에서 표준 태그와 형제 순서만 허용한다.
const ELEMENT_PATTERN =
  /^(?:a|button|div|span|section|nav|main|header|footer|aside|article|ul|ol|li|p|strong|small|em|b|i|h[1-6]|img|picture|svg|path|g|circle|rect|label|form|table|tbody|tr|td|body):nth-child="\d+"nth-of-type="\d+"$/;

const EXCLUDED_ROUTES = [
  '/support/inquiry',
  '/my/profile',
  '/my/rewards',
  '/memo',
];

export const createPostHogFilter = (
  resolveRoute: ResolveRoute,
): BeforeSendFn => {
  return ({ event, uuid, timestamp, properties }) => {
    const id = properties.distinct_id;
    const isMember =
      typeof id === 'string' &&
      /^[1-9]\d*$/.test(id) &&
      Number.isSafeInteger(Number(id));
    const distinctId = isMember ? id : getAnonymousId(id);
    if (!distinctId) return null;

    const url = new URL(properties.$current_url ?? window.location.href);
    const path = resolveRoute(url.pathname) ?? '/unknown';
    const safeProperties: Record<string, unknown> = {
      token: properties.token,
      distinct_id: distinctId,
      $session_id: getAnonymousId(properties.$session_id),
      $window_id: getAnonymousId(properties.$window_id),
      $pageview_id: getAnonymousId(properties.$pageview_id),
      $process_person_profile: isMember,
      $is_identified: isMember,
      $geoip_disable: true,
      $ip: null,
      $pathname: path,
      $current_url: window.location.origin + path,
    };

    switch (event) {
      case '$identify': {
        const anonymousId = getAnonymousId(properties.$anon_distinct_id);
        if (!isMember || !anonymousId) return null;
        safeProperties.$anon_distinct_id = anonymousId;
        break;
      }
      case '$autocapture': {
        if (
          properties.$event_type !== 'click' ||
          path === '/unknown' ||
          EXCLUDED_ROUTES.some((route) => path.startsWith(route))
        ) {
          return null;
        }
        const chain = properties.$elements_chain;
        if (typeof chain !== 'string') return null;
        const elements = chain
          .split(';')
          .filter((item) => ELEMENT_PATTERN.test(item));
        if (!elements.length) return null;
        safeProperties.$elements_chain = elements.join(';');
        safeProperties.$event_type = 'click';
        break;
      }
      case '$pageview':
      case '$pageleave':
        break;
      case 'sign_up':
        if (properties.method === 'oauth') safeProperties.method = 'oauth';
        break;
      case 'article_read_completed':
        if (Number.isSafeInteger(properties.article_id)) {
          safeProperties.article_id = properties.article_id;
        }
        break;
      default:
        return null;
    }

    // $set과 $set_once에는 최초 유입 주소와 검색어가 포함될 수 있다.
    return { event, uuid, timestamp, properties: safeProperties };
  };
};
