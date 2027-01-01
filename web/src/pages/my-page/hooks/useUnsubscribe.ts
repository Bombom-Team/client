import { useState } from 'react';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { useUnsubscribeNewsletterMutation } from '@/pages/my-page/hooks/useUnsubscribeNewsletterMutation';

interface ConfirmUnsubscribeParams {
  newsletterId?: number;
  isRemoval: boolean;
}

export const useUnsubscribe = () => {
  const [selectedSubscriptionId, setSelectedSubscriptionId] = useState<
    number | null
  >(null);
  const { mutateAsync: unsubscribeNewsletter } =
    useUnsubscribeNewsletterMutation();

  const selectNewsletter = (id: number | null) => {
    setSelectedSubscriptionId(id);
  };

  const confirmUnsubscribe = async ({
    newsletterId,
    isRemoval,
  }: ConfirmUnsubscribeParams) => {
    if (!selectedSubscriptionId) return;

    await unsubscribeNewsletter({
      subscriptionId: selectedSubscriptionId,
      isRemoval,
    });
    trackPostHogEvent(
      isRemoval ? 'subscription_removed_from_list' : 'newsletter_unsubscribed',
      { newsletter_id: newsletterId },
    );
  };

  return {
    selectedSubscriptionId,
    selectNewsletter,
    confirmUnsubscribe,
  };
};
