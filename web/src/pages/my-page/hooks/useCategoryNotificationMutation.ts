import { toast } from '@bombom/shared/ui-web';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { t } from 'i18next';
import { patchNotificationSetting } from '@/apis/notification/notification.api';
import { queries } from '@/apis/queries';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { Category } from '../types/notification';

interface UseCategoryNotificationMutationParams {
  memberId: number;
}

interface MutationFnParams {
  enabled: boolean;
  category: Category;
}

const useCategoryNotificationMutation = ({
  memberId,
}: UseCategoryNotificationMutationParams) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ enabled, category }: MutationFnParams) =>
      patchNotificationSetting({ memberId, enabled, category }),
    onSuccess: (_, { category, enabled }) => {
      trackPostHogEvent('notification_setting_changed', {
        enabled,
        step: 'category',
        category,
      });
      queryClient.invalidateQueries({
        queryKey: queries.notificationSettings.category({ memberId, category })
          .queryKey,
      });
    },
    onError: (_, { category }) => {
      toast.error(t('my.notification.categoryUpdateFailed', { category }));
    },
  });
};

export default useCategoryNotificationMutation;
