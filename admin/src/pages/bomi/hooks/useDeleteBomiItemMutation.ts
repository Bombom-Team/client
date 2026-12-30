import { useMutation, useQueryClient } from '@tanstack/react-query';
import { BOMI_BAD_REQUEST_MESSAGES } from '../constants/bomiErrorMessages';
import { getBomiErrorMessage } from '../utils/bomiError';
import { isBomiRequiredSlot } from '../utils/bomiLayers';
import { deleteBomiItem } from '@/apis/bomi/bomi.api';
import { bomiQueries } from '@/apis/bomi/bomi.query';
import type { BomiSlot } from '@/apis/bomi/bomi.api';

interface UseDeleteBomiItemMutationParams {
  slot: BomiSlot;
  // 상세 화면을 떠나는 이동. 이동이 끝난 뒤 무효화한다.
  onSuccess?: () => Promise<void>;
}

export const useDeleteBomiItemMutation = ({
  slot,
  onSuccess,
}: UseDeleteBomiItemMutationParams) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteBomiItem,
    onSuccess: async ({ redressedCount, revokedOwnerCount }) => {
      // 상세 화면을 먼저 떠나, 무효화가 지운 아이템의 착용 인원·보유자를 다시 받지 않게 한다
      await onSuccess?.();
      await queryClient.invalidateQueries({ queryKey: bomiQueries.all });
      const redressText = isBomiRequiredSlot(slot)
        ? `${redressedCount}명을 기본 아이템으로 갈아입혔고`
        : `${redressedCount}명에게서 이 아이템을 벗겼고`;
      alert(
        `삭제했습니다. ${redressText}, 보유 기록 ${revokedOwnerCount}건을 지웠습니다.`,
      );
    },
    onError: (error) => {
      alert(
        getBomiErrorMessage(error, {
          badRequestMessage: BOMI_BAD_REQUEST_MESSAGES.deleteItem,
          fallbackMessage: '아이템을 삭제하지 못했습니다.',
        }),
      );
    },
  });
};
