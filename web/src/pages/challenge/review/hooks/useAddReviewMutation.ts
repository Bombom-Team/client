import { toast } from '@bombom/shared/ui-web';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { postChallengeReview } from '@/apis/challenge/challenge.api';
import { queries } from '@/apis/queries';
import { trackAction } from '@/libs/posthog/actions';
import type { PostChallengeReviewParams } from '@/apis/challenge/challenge.api';

interface UseAddReviewMutationParams {
  challengeId: number;
  onSuccess?: () => void;
}

const useAddReviewMutation = ({
  challengeId,
  onSuccess,
}: UseAddReviewMutationParams) => {
  const queryClient = useQueryClient();

  return useMutation({
    meta: trackAction('challenge_review_created', {
      challenge_id: challengeId,
    }),
    mutationFn: (params: PostChallengeReviewParams) =>
      postChallengeReview(challengeId, params),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queries.reviews.all(challengeId),
      });
      queryClient.invalidateQueries({
        queryKey: queries.memberProgress(challengeId).queryKey,
      });
      queryClient.invalidateQueries({
        queryKey: queries.memberStreak({
          id: challengeId,
          limit: 5,
        }).queryKey,
      });
      onSuccess?.();
    },
    onError: () => {
      toast.error('리뷰 등록에 실패했습니다. 다시 시도해주세요.');
    },
  });
};

export default useAddReviewMutation;
