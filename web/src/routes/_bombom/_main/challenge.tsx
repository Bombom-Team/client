import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { useIsChallengeAvailable } from '@/hooks/useIsChallengeAvailable';
import { getCurrentLocale } from '@/libs/i18n/currentLocale';
import ChallengeComingSoon from '@/pages/challenge/components/ChallengeComingSoon/ChallengeComingSoon';
import { isChallengeAvailable } from '@/utils/challengeAvailability';

export const Route = createFileRoute('/_bombom/_main/challenge')({
  // 영어 화면에서 하위 route로 들어오면 그 route가 챌린지 데이터를 불러오기 전에 안내 화면 주소로 보낸다
  beforeLoad: ({ location }) => {
    if (isChallengeAvailable(getCurrentLocale())) return;
    if (location.pathname === '/challenge') return;

    throw redirect({ to: '/challenge', replace: true });
  },
  component: ChallengeLayout,
});

function ChallengeLayout() {
  const isAvailable = useIsChallengeAvailable();

  // 로그인 후 계정 언어로 바뀌는 경우도 있어 렌더링 시점에도 확인한다
  if (!isAvailable) return <ChallengeComingSoon />;

  return <Outlet />;
}
