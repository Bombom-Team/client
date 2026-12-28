import { useMutation, useQueryClient } from '@tanstack/react-query';
import { BOMI_BAD_REQUEST_MESSAGES } from '../constants/bomiErrorMessages';
import { getBomiErrorMessage } from '../utils/bomiError';
import { patchBomiItem } from '@/apis/bomi/bomi.api';
import { bomiQueries } from '@/apis/bomi/bomi.query';

export const useUpdateBomiItemNameMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: patchBomiItem,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: bomiQueries.all });
      alert('이름을 바꿨습니다.');
    },
    onError: (error) => {
      alert(
        getBomiErrorMessage(error, {
          badRequestMessage: BOMI_BAD_REQUEST_MESSAGES.rename,
          fallbackMessage: '이름을 바꾸지 못했습니다.',
        }),
      );
    },
  });
};
