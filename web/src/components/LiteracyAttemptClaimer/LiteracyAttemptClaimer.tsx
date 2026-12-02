import { useClaimLiteracyAttempts } from '@/hooks/useClaimLiteracyAttempts';

// useAuth는 AuthProvider 안에서만 쓸 수 있어서, 훅만 부르는 컴포넌트로 AuthProvider 안에 둔다.
const LiteracyAttemptClaimer = () => {
  useClaimLiteracyAttempts();

  return null;
};

export default LiteracyAttemptClaimer;
