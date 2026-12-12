import { createFileRoute, Navigate, Outlet } from '@tanstack/react-router';
import { useIsChallengeAvailable } from '@/hooks/useIsChallengeAvailable';

export const Route = createFileRoute('/_bombom/_main/challenge')({
  component: ChallengeLayout,
});

function ChallengeLayout() {
  const isChallengeAvailable = useIsChallengeAvailable();

  // 메뉴를 숨겨도 공유 링크·북마크·푸시로 들어올 수 있어 홈으로 보낸다
  if (!isChallengeAvailable) return <Navigate to="/" replace />;

  return <Outlet />;
}
