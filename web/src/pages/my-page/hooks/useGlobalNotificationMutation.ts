import { toast } from '@bombom/shared/ui-web';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { t } from 'i18next';
import { putNotificationSettings } from '@/apis/notification/notification.api';
import { queries } from '@/apis/queries';
import { trackPostHogEvent } from '@/libs/posthog/posthog';

interface UseGlobalNotificationMutationParams {
  memberId: number;
  deviceUuid: string;
}

const useGlobalNotificationMutation = ({
  memberId,
  deviceUuid,
}: UseGlobalNotificationMutationParams) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (enabled: boolean) =>
      putNotificationSettings({ memberId, deviceUuid, enabled }),
    onSuccess: (_, enabled) => {
      trackPostHogEvent('notification_setting_changed', {
        enabled,
        step: 'global',
      });
      queryClient.invalidateQueries({
        queryKey: queries.notificationSettings.all(memberId),
      });
    },
    onError: () => {
      toast.error(t('my.notification.globalUpdateFailed'));
    },
  });
};

export default useGlobalNotificationMutation;
