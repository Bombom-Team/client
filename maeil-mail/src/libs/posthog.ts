import { DEVICE_BREAKPOINTS } from '@bombom/shared/ui-web';
import posthogSdk from 'posthog-js';
import { MAEIL_MAIL_URL } from '@/constants/urls';
import { ENV } from '@/env';

const EVENTS = [
  'screen_viewed',
  'maeil_mail_landing_viewed',
  'maeil_mail_answer_viewed',
  'maeil_mail_track_changed',
  'newsletter_subscribe_clicked',
  'newsletter_subscription_started',
  'newsletter_subscription_completed',
  'action_failed',
  'faq_toggled',
] as const;
type EventName = (typeof EVENTS)[number];
interface Fields {
  step?: 'FE' | 'BE';
  enabled?: boolean;
  has_answer?: boolean;
  faq_id?: number;
  attempt_id?: string;
}
const uuidValue = (value: unknown) =>
  typeof value === 'string' &&
  /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(value)
    ? value
    : undefined;
let client: typeof posthogSdk | undefined;
let viewId: string | undefined;
let screen = '/unknown';
let source = 'direct';

export const initTracking = () => {
  if (
    !import.meta.env.PROD ||
    location.origin !== MAEIL_MAIL_URL ||
    !ENV.posthogProjectToken
  )
    return;
  try {
    client = posthogSdk.init(ENV.posthogProjectToken, {
      api_host: 'https://us.i.posthog.com',
      autocapture: false,
      capture_pageview: false,
      capture_pageleave: false,
      save_referrer: false,
      save_campaign_params: false,
      disable_capture_url_hashes: true,
      disable_session_recording: true,
      advanced_disable_flags: true,
      disable_surveys: true,
      capture_performance: false,
      capture_heatmaps: false,
      capture_dead_clicks: false,
      rageclick: false,
      before_send: ({ event, uuid, timestamp, properties: p }) => {
        const member =
          typeof p.distinct_id === 'string' &&
          /^[1-9]\d*$/.test(p.distinct_id) &&
          Number.isSafeInteger(Number(p.distinct_id));
        const id = member ? p.distinct_id : uuidValue(p.distinct_id);
        if (
          !id ||
          (event === '$identify'
            ? !member || !uuidValue(p.$anon_distinct_id)
            : !EVENTS.some((name) => name === event))
        )
          return null;
        return {
          event,
          uuid,
          timestamp,
          properties: {
            token: p.token,
            distinct_id: id,
            $anon_distinct_id: uuidValue(p.$anon_distinct_id),
            $session_id: uuidValue(p.$session_id),
            $is_identified: member,
            $process_person_profile: member,
            $ip: null,
            $geoip_disable: true,
            service: 'maeil_mail',
            surface: 'web',
            platform: 'web',
            layout:
              innerWidth <= DEVICE_BREAKPOINTS.mobileMax
                ? 'mobile'
                : innerWidth <= DEVICE_BREAKPOINTS.tabletMax
                  ? 'tablet'
                  : 'desktop',
            screen,
            source,
            view_id: viewId,
            is_logged_in: member,
            schema_version: 1,
            provider: 'maeil_mail',
            step: p.step === 'FE' || p.step === 'BE' ? p.step : undefined,
            enabled: typeof p.enabled === 'boolean' ? p.enabled : undefined,
            has_answer:
              typeof p.has_answer === 'boolean' ? p.has_answer : undefined,
            faq_id: Number.isSafeInteger(p.faq_id) ? p.faq_id : undefined,
            attempt_id: uuidValue(p.attempt_id),
            action:
              event === 'action_failed'
                ? 'newsletter_subscription_completed'
                : undefined,
          },
        };
      },
    });
  } catch {
    client = undefined;
  }
};

export const track = (name: EventName, fields: Fields = {}) => {
  try {
    client?.capture(name, fields);
  } catch {
    return;
  }
};

export const syncMember = (memberId?: number) => {
  if (!client) return;
  try {
    const id = client.get_distinct_id();
    if (id === String(memberId)) return;
    if (/^[1-9]\d*$/.test(id)) client.reset();
    if (memberId) client.identify(String(memberId));
  } catch {
    return;
  }
};

export const enterPage = (route: string) => {
  source = viewId ? screen : 'direct';
  screen = route;
  viewId = globalThis.crypto?.randomUUID?.();
  track('screen_viewed');
  if (route === '/') track('maeil_mail_landing_viewed');
};
