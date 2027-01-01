import { toast } from '@bombom/shared/ui-web';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { t } from 'i18next';
import { postNewsletterUnsubscribe } from '@/apis/members/members.api';
import { queries } from '@/apis/queries';
import type { PostNewsletterUnsubscribeParams } from '@/apis/members/members.api';

interface UnsubscribeNewsletterMutationParams
  extends PostNewsletterUnsubscribeParams {
  // 취소 실패한 구독을 사용자가 직접 취소한 뒤 봄봄 목록에서만 지우는 경우
  isRemoval: boolean;
}

export const useUnsubscribeNewsletterMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ subscriptionId }: UnsubscribeNewsletterMutationParams) =>
      postNewsletterUnsubscribe({ subscriptionId }),
    onSuccess: (_data, { isRemoval }) => {
      queryClient.invalidateQueries({
        queryKey: queries.mySubscriptions.all(),
      });

      toast.success(
        t(
          isRemoval
            ? 'my.subscriptions.removed'
            : 'my.subscriptions.unsubscribed',
        ),
      );
    },
    onError: () => {
      toast.error(t('my.subscriptions.unsubscribeFailed'));
    },
  });
};
