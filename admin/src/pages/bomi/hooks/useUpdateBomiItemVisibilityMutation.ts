import { useMutation, useQueryClient } from '@tanstack/react-query';
import { BOMI_BAD_REQUEST_MESSAGES } from '../constants/bomiErrorMessages';
import { getBomiErrorMessage } from '../utils/bomiError';
import { isBomiRequiredSlot } from '../utils/bomiLayers';
import { patchBomiItemVisibility } from '@/apis/bomi/bomi.api';
import { bomiQueries } from '@/apis/bomi/bomi.query';
import type { BomiSlot } from '@/apis/bomi/bomi.api';

interface UseUpdateBomiItemVisibilityMutationParams {
  slot: BomiSlot;
  onSuccess?: () => void;
}

export const useUpdateBomiItemVisibilityMutation = ({
  slot,
  onSuccess,
}: UseUpdateBomiItemVisibilityMutationParams) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: patchBomiItemVisibility,
    onSuccess: async ({ isVisible, redressedCount }) => {
      // 확인 모달을 먼저 닫아, 무효화가 닫힐 모달의 착용 인원까지 다시 받지 않게 한다
      onSuccess?.();
      await queryClient.invalidateQueries({ queryKey: bomiQueries.all });
      if (isVisible) {
        alert('공개로 바꿨습니다.');
        return;
      }
      alert(
        isBomiRequiredSlot(slot)
          ? `비공개로 바꿨습니다. ${redressedCount}명을 기본 아이템으로 갈아입혔습니다.`
          : `비공개로 바꿨습니다. ${redressedCount}명에게서 이 아이템을 벗겼습니다.`,
      );
    },
    onError: (error) => {
      alert(
        getBomiErrorMessage(error, {
          badRequestMessage: BOMI_BAD_REQUEST_MESSAGES.visibility,
          fallbackMessage: '공개 여부를 바꾸지 못했습니다.',
        }),
      );
    },
  });
};
