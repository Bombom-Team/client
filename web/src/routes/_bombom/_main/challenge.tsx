import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { useIsChallengeAvailable } from '@/hooks/useIsChallengeAvailable';
import { getCurrentLocale } from '@/libs/i18n/currentLocale';
import { fetchSettledLocale } from '@/libs/i18n/settledLocale';
import { useIsAccountLocaleApplied } from '@/libs/i18n/useIsAccountLocaleApplied';
import ChallengeComingSoon from '@/pages/challenge/components/ChallengeComingSoon/ChallengeComingSoon';
import { isChallengeAvailable } from '@/utils/challengeAvailability';

export const Route = createFileRoute('/_bombom/_main/challenge')({
  // 영어 화면에서 하위 route로 들어오면 그 route가 챌린지 데이터를 불러오기 전에 안내 화면 주소로 보낸다
  beforeLoad: async ({ context, location }) => {
    if (isChallengeAvailable(getCurrentLocale())) return;
    if (location.pathname === '/challenge') return;
    // 브라우저 언어가 영어여도 계정 언어가 한국어면 곧 한국어로 바뀌므로 하위 주소를 유지한다
    if (isChallengeAvailable(await fetchSettledLocale(context.queryClient)))
      return;

    throw redirect({ to: '/challenge', replace: true });
  },
  component: ChallengeLayout,
});

function ChallengeLayout() {
  const isAvailable = useIsChallengeAvailable();
  const isAccountLocaleApplied = useIsAccountLocaleApplied();

  if (isAvailable) return <Outlet />;
  // 계정 언어가 한국어일 수 있어, 적용될 때까지 안내를 띄우지 않는다
  if (!isAccountLocaleApplied) return null;

  // 로그인 후 계정 언어로 바뀌는 경우도 있어 렌더링 시점에도 확인한다
  return <ChallengeComingSoon />;
}
