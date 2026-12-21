import { toast } from '@bombom/shared/ui-web';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { cancelChallengeApplication } from '@/apis/challenge/challenge.api';
import { challengeQueries } from '@/apis/challenge/challenge.query';
import { trackAction } from '@/libs/posthog/actions';

interface UseChallengeCancelMutationProps {
  challengeId: number;
}

const useChallengeCancelMutation = ({
  challengeId,
}: UseChallengeCancelMutationProps) => {
  const queryClient = useQueryClient();

  return useMutation({
    meta: trackAction('challenge_application_cancelled', {
      challenge_id: challengeId,
    }),
    mutationFn: () => cancelChallengeApplication(challengeId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: challengeQueries.challenges().queryKey,
      });
      queryClient.invalidateQueries({
        queryKey: challengeQueries.challengeSummaries().queryKey,
      });

      toast.success('챌린지 신청 취소가 완료되었습니다.');
    },
  });
};

export default useChallengeCancelMutation;
