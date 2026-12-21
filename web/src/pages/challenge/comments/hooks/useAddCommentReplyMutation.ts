import { toast } from '@bombom/shared/ui-web';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  postCommentReply,
  type PostCommentReplyParams,
} from '@/apis/challenge/challenge.api';
import { queries } from '@/apis/queries';
import { trackAction } from '@/libs/posthog/actions';

interface UseAddCommentReplyMutationParams {
  challengeId: number;
  commentId: number;
}

export const useAddCommentReplyMutation = ({
  challengeId,
  commentId,
}: UseAddCommentReplyMutationParams) => {
  const queryClient = useQueryClient();

  return useMutation({
    meta: trackAction('comment_reply_created', {
      challenge_id: challengeId,
      comment_id: commentId,
    }),
    mutationFn: (params: PostCommentReplyParams) =>
      postCommentReply(challengeId, commentId, params),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queries.comments.all(challengeId),
      });
    },
    onError: () => {
      toast.error('답글 등록에 실패했습니다. 다시 시도해주세요.');
    },
  });
};
