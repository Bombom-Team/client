import { createFileRoute, Outlet } from '@tanstack/react-router';
import { useIsChallengeAvailable } from '@/hooks/useIsChallengeAvailable';
import ChallengeComingSoon from '@/pages/challenge/components/ChallengeComingSoon/ChallengeComingSoon';

export const Route = createFileRoute('/_bombom/_main/challenge')({
  component: ChallengeLayout,
});

function ChallengeLayout() {
  const isChallengeAvailable = useIsChallengeAvailable();

  // 로그인 후 계정 언어로 바뀌는 경우도 있어 렌더링 시점에 확인한다
  if (!isChallengeAvailable) return <ChallengeComingSoon />;

  return <Outlet />;
}
