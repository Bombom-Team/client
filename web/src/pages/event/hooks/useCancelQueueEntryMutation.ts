import { toast } from '@bombom/shared/ui-web';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { t } from 'i18next';
import { deleteMyQueueEntry } from '@/apis/event/event.api';
import { queries } from '@/apis/queries';
import type { CouponName } from '@/apis/event/event.api';

interface UseCancelQueueEntryMutationParams {
  couponName: CouponName;
  onCancelSuccess?: () => void;
}

export const useCancelQueueEntryMutation = ({
  couponName,
  onCancelSuccess,
}: UseCancelQueueEntryMutationParams) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deleteMyQueueEntry(couponName),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queries.queueEntry(couponName).queryKey,
      });
      onCancelSuccess?.();
    },
    onError: () => {
      toast.error(t('event.toast.cancelFailed'));
    },
  });
};
