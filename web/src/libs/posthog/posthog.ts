import posthog from 'posthog-js';
import { createPostHogFilter } from './privacy';
import { ENV } from '@/apis/env';
import { isProduction } from '@/utils/environment';

export const initPostHog = (
  resolveRoute: (path: string) => string | undefined,
) => {
  if (!isProduction || !ENV.posthogProjectToken) return;
  posthog.init(ENV.posthogProjectToken, {
    api_host: 'https://us.i.posthog.com',
    autocapture: {
      dom_event_allowlist: ['click'],
      css_selector_ignorelist: [
        'input',
        'textarea',
        'select',
        '[contenteditable]',
      ],
    },
    capture_pageview: { path: true },
    capture_pageleave: true,
    mask_all_text: true,
    mask_all_element_attributes: true,
    save_referrer: false,
    save_campaign_params: false,
    disable_capture_url_hashes: true,
    capture_heatmaps: false,
    capture_dead_clicks: false,
    rageclick: false,
    capture_performance: false,
    advanced_disable_flags: true,
    disable_surveys: true,
    before_send: createPostHogFilter(resolveRoute),
    disable_session_recording: true,
    person_profiles: 'identified_only',
    persistence: 'localStorage',
  });
};

export { posthog };
