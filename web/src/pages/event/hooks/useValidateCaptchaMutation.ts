import { toast } from '@bombom/shared/ui-web';
import { useMutation } from '@tanstack/react-query';
import { t } from 'i18next';
import { postCaptcha } from '@/apis/event/event.api';
import { trackPostHogEvent } from '@/libs/posthog/posthog';

export const useValidateCaptchaMutation = () => {
  return useMutation({
    mutationFn: (token: string) => postCaptcha(token),
    onSuccess: () => {
      trackPostHogEvent('captcha_checked', { is_success: true });
    },
    onError: () => {
      trackPostHogEvent('captcha_checked', { is_success: false });
      toast.error(t('event.toast.captchaFailed'));
    },
  });
};
