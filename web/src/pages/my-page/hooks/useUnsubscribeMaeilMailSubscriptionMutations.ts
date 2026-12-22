import { toast } from '@bombom/shared/ui-web';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { t } from 'i18next';
import { queries } from '@/apis/queries';
import { deleteNativeMaeilMailSubscription } from '@/apis/subscriptions/subscriptions.api';
import { trackAction } from '@/libs/posthog/actions';

export const useUnsubscribeMaeilMailSubscriptionMutations = () => {
  const queryClient = useQueryClient();

  return useMutation({
    meta: trackAction('newsletter_unsubscribed', { provider: 'maeil_mail' }),
    mutationFn: deleteNativeMaeilMailSubscription,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queries.nativeMaeilMailSubscription().queryKey,
      });
      queryClient.invalidateQueries({
        queryKey: queries.mySubscriptions.all(),
      });

      toast.success(t('my.subscriptions.unsubscribed'));
    },
    onError: () => toast.error(t('my.subscriptions.unsubscribeFailed')),
  });
};
