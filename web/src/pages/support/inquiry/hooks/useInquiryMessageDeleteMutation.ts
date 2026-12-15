import { toast } from '@bombom/shared/ui-web';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { t } from 'i18next';
import { deleteInquiryMessage } from '@/apis/inquiry/inquiry.api';
import { INQUIRY_ROOMS_QUERY_KEY } from '@/apis/inquiry/inquiry.query';
import { queries } from '@/apis/queries';

interface UseInquiryMessageDeleteMutationParams {
  roomId: number;
}

export const useInquiryMessageDeleteMutation = ({
  roomId,
}: UseInquiryMessageDeleteMutationParams) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (messageId: number) => deleteInquiryMessage(roomId, messageId),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: queries.inquiryMessages(roomId).queryKey,
        }),
        queryClient.invalidateQueries({
          queryKey: INQUIRY_ROOMS_QUERY_KEY,
        }),
      ]),
    onError: () => {
      toast.error(t('support.inquiry.message.deleteFailed'));
    },
  });
};
