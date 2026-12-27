import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteBomiItemOwner } from '@/apis/bomi/bomi.api';
import { bomiQueries } from '@/apis/bomi/bomi.query';

export const useRevokeBomiItemMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteBomiItemOwner,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: bomiQueries.all });
    },
    onError: (error) => {
      const detail = error instanceof Error && error.message;
      alert(`회수에 실패했습니다.${detail ? `\n${detail}` : ''}`);
    },
  });
};
