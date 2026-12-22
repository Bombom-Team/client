import { toast } from '@bombom/shared/ui-web';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { putChallengeCommentLike } from '@/apis/challenge/challenge.api';
import { queries } from '@/apis/queries';
import { trackAction } from '@/libs/posthog/actions';

interface UseAddCommentLikeMutationParams {
  challengeId: number;
  commentId: number;
}

export const useAddCommentLikeMutation = ({
  challengeId,
  commentId,
}: UseAddCommentLikeMutationParams) => {
  const queryClient = useQueryClient();

  return useMutation({
    meta: trackAction('comment_like_changed', {
      challenge_id: challengeId,
      comment_id: commentId,
      enabled: true,
    }),
    mutationFn: () => putChallengeCommentLike(challengeId, commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queries.comments.all(challengeId),
      });
    },
    onError: () => {
      toast.error('좋아요 추가에 실패했습니다. 다시 시도해주세요.');
    },
  });
};
