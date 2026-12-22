import { toast } from '@bombom/shared/ui-web';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { t } from 'i18next';
import {
  deleteNewsletterRequestLike,
  putNewsletterRequestLike,
} from '@/apis/newsletterRequests/newsletterRequests.api';
import { queries } from '@/apis/queries';
import { trackPostHogEvent } from '@/libs/posthog/posthog';

interface ToggleNewsletterRequestLikeVariables {
  newsletterRequestId: number;
  liked: boolean;
}

interface UseToggleNewsletterRequestLikeMutationParams {
  onSuccess?: () => void;
}

const useToggleNewsletterRequestLikeMutation = (
  options?: UseToggleNewsletterRequestLikeMutationParams,
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      newsletterRequestId,
      liked,
    }: ToggleNewsletterRequestLikeVariables) =>
      liked
        ? deleteNewsletterRequestLike({ newsletterRequestId })
        : putNewsletterRequestLike({ newsletterRequestId }),
    onSuccess: async (_, { liked }) => {
      trackPostHogEvent('request_like_changed', { enabled: !liked });
      await queryClient.invalidateQueries({
        queryKey: queries.newsletterRequests().queryKey,
      });
      toast.success(
        liked
          ? t('newsletterRequest.like.canceled')
          : t('newsletterRequest.like.added'),
      );
      options?.onSuccess?.();
    },
    onError: () => {
      toast.error(t('newsletterRequest.like.failed'));
    },
  });
};

export default useToggleNewsletterRequestLikeMutation;
