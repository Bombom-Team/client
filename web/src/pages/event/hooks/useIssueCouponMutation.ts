import { ApiError } from '@bombom/shared/apis';
import { toast } from '@bombom/shared/ui-web';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { t } from 'i18next';
import { QUEUE_STATUS_TYPE } from '../constants/constants';
import { postIssueCoupon } from '@/apis/event/event.api';
import { eventQueries } from '@/apis/event/event.query';
import { trackAction } from '@/libs/posthog/actions';
import type { CouponName } from '@/apis/event/event.api';

interface UseIssueCouponMutationParams {
  couponName: CouponName;
}

export const useIssueCouponMutation = ({
  couponName,
}: UseIssueCouponMutationParams) => {
  const queryClient = useQueryClient();

  return useMutation({
    meta: trackAction('event_coupon_issued', {}),
    mutationFn: () => postIssueCoupon(couponName),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: eventQueries.myCoupons().queryKey,
      });
      queryClient.invalidateQueries({
        queryKey: eventQueries.queueEntry(couponName).queryKey,
      });
      toast.success(t('event.toast.issued'));
    },
    onError: (error) => {
      if (
        error instanceof ApiError &&
        error.rawBody?.reason === QUEUE_STATUS_TYPE.soldOut
      ) {
        queryClient.invalidateQueries({
          queryKey: eventQueries.queueEntry(couponName).queryKey,
        });
        return;
      }
      toast.error(t('event.toast.issueFailed'));
    },
  });
};
