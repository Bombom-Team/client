import { toast } from '@bombom/shared/ui-web';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { postChallengeComment } from '@/apis/challenge/challenge.api';
import { queries } from '@/apis/queries';
import { trackRetentionEvent } from '@/libs/googleAnalytics/retentionEvents';
import { trackAction } from '@/libs/posthog/actions';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type {
  PostChallengeCommentParams,
  PostChallengeCommentResponse,
} from '@/apis/challenge/challenge.api';

interface UseAddChallengeCommentMutationParams {
  challengeId: number;
  onSuccess?: (response: PostChallengeCommentResponse) => void;
}

const useAddChallengeCommentMutation = ({
  challengeId,
  onSuccess,
}: UseAddChallengeCommentMutationParams) => {
  const queryClient = useQueryClient();

  return useMutation({
    meta: trackAction('challenge_comment_created', {
      challenge_id: challengeId,
    }),
    mutationFn: (params: PostChallengeCommentParams) =>
      postChallengeComment(challengeId, params),
    onSuccess: (response) => {
      if (response.isFirstCompletion) {
        trackPostHogEvent('challenge_attendance_completed', {
          challenge_id: challengeId,
        });
        trackRetentionEvent('challenge_attendance_completed', {
          challenge_id: String(challengeId),
        });
      }

      if (response.isChallengeCompleted) {
        trackPostHogEvent('challenge_completed', { challenge_id: challengeId });
        trackRetentionEvent('challenge_completed', {
          challenge_id: String(challengeId),
        });
      }

      queryClient.invalidateQueries({
        queryKey: queries.comments.all(challengeId),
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
      onSuccess?.(response);
    },
    onError: () => {
      toast.error('코멘트 등록에 실패했습니다. 다시 시도해주세요.');
    },
  });
};

export default useAddChallengeCommentMutation;
