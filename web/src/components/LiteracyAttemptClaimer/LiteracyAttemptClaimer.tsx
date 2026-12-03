import { useClaimLiteracyAttempts } from '@/hooks/useClaimLiteracyAttempts';
import { useRestoreLiteracyVisitorId } from '@/hooks/useRestoreLiteracyVisitorId';

// useAuth는 AuthProvider 안에서만 쓸 수 있어서, 훅만 부르는 컴포넌트로 AuthProvider 안에 둔다.
// 주소로 넘어온 visitorId를 먼저 저장해야 claim이 그 값을 읽으므로 복원 훅을 먼저 부른다.
const LiteracyAttemptClaimer = () => {
  useRestoreLiteracyVisitorId();
  useClaimLiteracyAttempts();

  return null;
};

export default LiteracyAttemptClaimer;
