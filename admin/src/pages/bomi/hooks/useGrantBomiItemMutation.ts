import { useMutation, useQueryClient } from '@tanstack/react-query';
import { postBomiItemOwners } from '@/apis/bomi/bomi.api';
import { bomiQueries } from '@/apis/bomi/bomi.query';

interface UseGrantBomiItemMutationParams {
  onGranted?: () => void;
}

export const useGrantBomiItemMutation = ({
  onGranted,
}: UseGrantBomiItemMutationParams = {}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: postBomiItemOwners,
    onSuccess: async ({ grantedCount, skippedCount }) => {
      await queryClient.invalidateQueries({ queryKey: bomiQueries.all });
      onGranted?.();
      alert(
        skippedCount > 0
          ? `${grantedCount}명에게 부여했습니다. 이미 가진 ${skippedCount}명은 건너뛰었습니다.`
          : `${grantedCount}명에게 부여했습니다.`,
      );
    },
    onError: (error) => {
      const detail = error instanceof Error && error.message;
      alert(`부여에 실패했습니다.${detail ? `\n${detail}` : ''}`);
    },
  });
};
