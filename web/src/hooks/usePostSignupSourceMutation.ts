import { toast } from '@bombom/shared/ui-web';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { t } from 'i18next';
import { queries } from '@/apis/queries';
import { postSignupSource } from '@/apis/signupSource/signupSource.api';
import { trackAction } from '@/libs/posthog/actions';

interface UsePostSignupSourceMutationParams {
  onSuccess?: () => void;
}

export const usePostSignupSourceMutation = ({
  onSuccess,
}: UsePostSignupSourceMutationParams = {}) => {
  const queryClient = useQueryClient();

  return useMutation({
    meta: trackAction('signup_source_saved', {}),
    mutationFn: postSignupSource,
    onSuccess: () => {
      queryClient.setQueryData(queries.signupSourceStatus().queryKey, {
        needsSignupSource: false,
      });
      onSuccess?.();
    },
    onError: () => {
      toast.error(t('signupSource.source.saveFailed'));
    },
  });
};
