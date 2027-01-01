import { ApiError } from '@bombom/shared/apis';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { BOMI_BAD_REQUEST_MESSAGES } from '../constants/bomiErrorMessages';
import { getBomiErrorMessage } from '../utils/bomiError';
import { putBomiItemOrder } from '@/apis/bomi/bomi.api';
import { bomiQueries } from '@/apis/bomi/bomi.query';

interface UseUpdateBomiItemOrderMutationParams {
  onSettled: () => void;
}

export const useUpdateBomiItemOrderMutation = ({
  onSettled,
}: UseUpdateBomiItemOrderMutationParams) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: putBomiItemOrder,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: bomiQueries.all });
      onSettled();
    },
    onError: async (error) => {
      alert(
        getBomiErrorMessage(error, {
          badRequestMessage: BOMI_BAD_REQUEST_MESSAGES.order,
          fallbackMessage: '순서를 저장하지 못했습니다.',
        }),
      );
      // 400은 다른 곳에서 아이템이 추가되는 등 보낸 목록이 서버의 슬롯 목록과 달라진 경우다
      if (error instanceof ApiError && error.status === 400) {
        await queryClient.invalidateQueries({ queryKey: bomiQueries.all });
        onSettled();
      }
    },
  });
};
