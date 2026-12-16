import { toast } from '@bombom/shared/ui-web';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { t } from 'i18next';
import { sendInquiryMessage } from '@/apis/inquiry/inquiry.api';
import { INQUIRY_ROOMS_QUERY_KEY } from '@/apis/inquiry/inquiry.query';
import { queries } from '@/apis/queries';
import { trackAction } from '@/libs/posthog/actions';
import type { SendInquiryMessageBody } from '@/apis/inquiry/inquiry.api';

interface UseInquiryMessageSendMutationParams {
  roomId: number;
}

export const useInquiryMessageSendMutation = ({
  roomId,
}: UseInquiryMessageSendMutationParams) => {
  const queryClient = useQueryClient();

  return useMutation({
    meta: trackAction('inquiry_message_sent', {}),
    mutationFn: (body: SendInquiryMessageBody) =>
      sendInquiryMessage(roomId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queries.inquiryMessages(roomId).queryKey,
      });
      queryClient.invalidateQueries({
        queryKey: INQUIRY_ROOMS_QUERY_KEY,
      });
    },
    onError: () => {
      toast.error(t('support.inquiry.message.sendFailed'));
    },
  });
};
