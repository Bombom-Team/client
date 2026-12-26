import { toast } from '@bombom/shared/ui-web';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { putMyBomi } from '@/apis/bomi/bomi.api';
import { queries } from '@/apis/queries';
import { trackAction } from '@/libs/posthog/actions';

export const useSaveBomiMutation = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  return useMutation({
    meta: trackAction('bomi_saved'),
    mutationFn: putMyBomi,
    // 다시 조회가 끝날 때까지 pending으로 두어, 저장 직후 이전 값으로 비교되지 않게 한다
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queries.myBomi().queryKey,
      });
      toast.success(t('bomi.saved'));
    },
    onError: () => {
      toast.error(t('bomi.saveFailed'));
    },
  });
};
