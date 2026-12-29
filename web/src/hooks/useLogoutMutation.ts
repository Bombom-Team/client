import { toast } from '@bombom/shared/ui-web';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { postLogout } from '@/apis/auth/auth.api';
import { clearRecapVisibility } from '@/apis/recap/recap.query';
import { accountLocaleStorage } from '@/libs/i18n/accountLocaleStorage';
import { trackAction } from '@/libs/posthog/actions';
import { syncPostHogMember } from '@/libs/posthog/syncPostHogMember';

export const useLogoutMutation = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['logout'],
    meta: trackAction('logout_completed', {}),
    mutationFn: postLogout,
    onSuccess: () => {
      window.gtag?.('set', { user_id: null });
      syncPostHogMember(null);
      // 로그아웃한 기기에는 계정 언어를 남기지 않는다
      accountLocaleStorage.remove();
      clearRecapVisibility(queryClient);
      window.location.reload();
    },
    onError: () => {
      toast.error(t('header.profile.logoutFailed'));
    },
  });
};
