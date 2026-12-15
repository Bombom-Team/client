import { toast } from '@bombom/shared/ui-web';
import { useMutation } from '@tanstack/react-query';
import { t } from 'i18next';
import { postCaptcha } from '@/apis/event/event.api';

export const useValidateCaptchaMutation = () => {
  return useMutation({
    mutationFn: (token: string) => postCaptcha(token),
    onError: () => {
      toast.error(t('event.toast.captchaFailed'));
    },
  });
};
