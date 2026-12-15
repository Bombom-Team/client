import { toast } from '@bombom/shared/ui-web';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { t } from 'i18next';
import { queries } from '@/apis/queries';
import { postSignupSource } from '@/apis/signupSource/signupSource.api';

interface UsePostSignupSourceMutationParams {
  onSuccess?: () => void;
}

export const usePostSignupSourceMutation = ({
  onSuccess,
}: UsePostSignupSourceMutationParams = {}) => {
  const queryClient = useQueryClient();

  return useMutation({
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
