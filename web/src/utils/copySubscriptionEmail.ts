import { copyToClipboard } from './copy';
import { trackPostHogEvent } from '@/libs/posthog/posthog';

export const copySubscriptionEmail = async (
  email: string,
  section: 'profile' | 'subscriptions',
) => {
  try {
    await copyToClipboard(email);
    trackPostHogEvent('subscription_email_copied', { section });
  } catch {
    trackPostHogEvent('action_failed', {
      action: 'subscription_email_copied',
      section,
    });
  }
};
