import { toast } from '@bombom/shared/ui-web';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { t } from 'i18next';
import { queries } from '@/apis/queries';
import { putNativeMaeilMailSubscription } from '@/apis/subscriptions/subscriptions.api';
import { trackAction } from '@/libs/posthog/actions';
import type { PutNativeMaeilMailSubscriptionParams } from '@/apis/subscriptions/subscriptions.api';

export const useUpdateMaeilMailSubscriptionMutations = () => {
  const queryClient = useQueryClient();

  return useMutation({
    meta: trackAction('maeil_mail_setting_updated', { provider: 'maeil_mail' }),
    mutationFn: (params: PutNativeMaeilMailSubscriptionParams) =>
      putNativeMaeilMailSubscription(params),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queries.nativeMaeilMailSubscription().queryKey,
      });
      toast.success(t('my.maeilMail.updated'));
    },
    onError: () => toast.error(t('my.maeilMail.updateFailed')),
  });
};
