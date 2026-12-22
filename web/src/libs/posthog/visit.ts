import {
  consumeSelection,
  enterVisit,
  getVisit,
  isFirstExposure,
} from './context';
import { enterFlow, exitFlow } from './flow';
import { trackPostHogEvent } from './posthog';
import type { ProductEvent, ProductProperties } from './events';

const SCREENS: Record<string, ProductEvent> = {
  '/blog': 'blog_viewed',
  '/landing': 'landing_viewed',
  '/login-guide': 'login_guide_viewed',
  '/signup': 'sign_up_started',
  '/': 'recommend_viewed',
  '/newsletter-requests/new': 'newsletter_request_started',
  '/my/profile': 'profile_viewed',
  '/my/reading-activity': 'reading_activity_viewed',
  '/my/notification': 'notification_settings_viewed',
  '/support': 'support_viewed',
  '/support/inquiry/new': 'inquiry_started',
  '/literacy': 'literacy_quiz_viewed',
  '/literacy/c/$attemptCode': 'literacy_quiz_viewed',
  '/event': 'event_viewed',
};

// 같은 대상을 보고 있는 동안에도 바뀌는 값이라 중복 여부를 판단할 때는 제외한다.
const CHANGING_FIELDS = new Set([
  'count',
  'unread_count',
  'result_count',
  'value',
  'enabled',
  'is_read',
  'is_bookmarked',
  'data_state',
  'start_depth',
  'query_length',
]);

export const trackOnce = (
  event: ProductEvent,
  properties: ProductProperties = {},
  visit = getVisit(),
) => {
  const target = Object.entries(properties).filter(
    ([key]) => !CHANGING_FIELDS.has(key),
  );
  if (!isFirstExposure(JSON.stringify([event, target]), visit)) return;
  trackPostHogEvent(event, { ...properties, view_id: visit?.id });
};

export const trackVisit = (screen: string, pathname: string) => {
  if (getVisit()?.pathname === pathname) return;
  exitFlow();
  enterVisit(screen, pathname);

  const path = screen.replace(/\/$/, '') || '/';
  if (path === '/signup') enterFlow('sign_up_submitted', 'signup');
  if (path === '/newsletter-requests/new')
    enterFlow('newsletter_request_completed', 'name');
  if (path === '/support/inquiry/new') enterFlow('inquiry_created', 'write');

  const origin = consumeSelection();
  trackPostHogEvent('screen_viewed', {
    origin_position: origin?.position,
    section: origin?.section,
    list_id: origin?.list_id,
  });
  if (path === '/my' || path.startsWith('/my/'))
    trackPostHogEvent('my_page_viewed', {});
  if (path === '/maintenance' || path === '/ranking')
    trackPostHogEvent('screen_state_viewed', {
      state: path === '/ranking' ? 'coming_soon' : 'maintenance',
    });
  const event = SCREENS[path];
  if (event) trackPostHogEvent(event, {});
};
