import { toast } from '@bombom/shared/ui-web';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { putMyBomi } from '@/apis/bomi/bomi.api';
import { queries } from '@/apis/queries';
import { trackAction } from '@/libs/posthog/actions';
import type { GetMyBomiResponse } from '@/apis/bomi/bomi.api';

export const useSaveBomiMutation = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  return useMutation({
    meta: trackAction('bomi_saved'),
    mutationFn: putMyBomi,
    // 다시 조회가 실패해도 편집기가 저장한 모습과 비교하도록 보낸 값으로 캐시를 먼저 바꾼다
    onSuccess: async (_, { pose, items }) => {
      const { queryKey } = queries.myBomi();
      queryClient.setQueryData<GetMyBomiResponse>(
        queryKey,
        (prev) => prev && { ...prev, pose, items: { ...items } },
      );
      await queryClient.invalidateQueries({ queryKey });
      toast.success(t('bomi.saved'));
    },
    onError: () => {
      toast.error(t('bomi.saveFailed'));
    },
  });
};
