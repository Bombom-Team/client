import { toast } from '@bombom/shared/ui-web';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { t } from 'i18next';
import { postNewsletterUnsubscribe } from '@/apis/members/members.api';
import { queries } from '@/apis/queries';
import type { PostNewsletterUnsubscribeParams } from '@/apis/members/members.api';

export const useUnsubscribeNewsletterMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: PostNewsletterUnsubscribeParams) =>
      postNewsletterUnsubscribe(params),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queries.mySubscriptions.all(),
      });

      toast.success(t('my.subscriptions.unsubscribed'));
    },
    onError: () => {
      toast.error(t('my.subscriptions.unsubscribeFailed'));
    },
  });
};
