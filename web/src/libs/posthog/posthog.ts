import posthog from 'posthog-js';
import { ENV } from '@/apis/env';
import { isProduction } from '@/utils/environment';

export const initPostHog = () => {
  if (!isProduction || !ENV.posthogProjectToken) return;
  posthog.init(ENV.posthogProjectToken, {
    api_host: 'https://us.i.posthog.com',
    autocapture: false,
    capture_pageview: false,
    capture_pageleave: false,
    disable_session_recording: true,
    person_profiles: 'identified_only',
  });
};

export { posthog };
