import { ApiError } from '@bombom/shared/apis';
import { useMutation } from '@tanstack/react-query';
import { postLiteracyQuizClaim } from '@/apis/literacyQuiz/literacyQuiz.api';
import { trackAction } from '@/libs/posthog/actions';

const MAX_RETRY_COUNT = 2;

// 가입 전환 집계용이라 실패해도 사용자에게 알리지 않는다.
// 앱 전체에서 한 번만 부르므로 일시적인 실패는 여기서 다시 시도한다.
// 서버는 회원이 비어 있는 시도만 채우므로 같은 요청을 다시 보내도 결과가 같다.
export const useClaimAttemptsMutation = () => {
  return useMutation({
    meta: trackAction('literacy_attempt_claimed', {}),
    mutationFn: postLiteracyQuizClaim,
    retry: (failureCount, error) => {
      // 4xx(인증·검증 오류)는 다시 보내도 해결되지 않는다.
      if (error instanceof ApiError && error.status < 500) return false;
      return failureCount < MAX_RETRY_COUNT;
    },
  });
};
