import { toast } from '@bombom/shared/ui-web';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { applyChallengeApplication } from '@/apis/challenge/challenge.api';
import { challengeQueries } from '@/apis/challenge/challenge.query';
import { trackRetentionEvent } from '@/libs/googleAnalytics/retentionEvents';
import { trackAction } from '@/libs/posthog/actions';

interface UseChallengeApplyMutationProps {
  challengeId: number;
}

const useChallengeApplyMutation = ({
  challengeId,
}: UseChallengeApplyMutationProps) => {
  const queryClient = useQueryClient();

  return useMutation({
    meta: trackAction('challenge_application_completed', {
      challenge_id: challengeId,
    }),
    mutationFn: () => applyChallengeApplication(challengeId),
    onSuccess: () => {
      trackRetentionEvent('challenge_application_completed', {
        challenge_id: String(challengeId),
      });

      queryClient.invalidateQueries({
        queryKey: challengeQueries.challenges().queryKey,
      });
      queryClient.invalidateQueries({
        queryKey: challengeQueries.challengeSummaries().queryKey,
      });

      toast.success('챌린지 신청에 성공했습니다.');
    },
  });
};

export default useChallengeApplyMutation;
