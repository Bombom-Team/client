import { createFileRoute, Navigate } from '@tanstack/react-router';
import { Suspense, useEffect } from 'react';
import { useIsChallengeAvailable } from '@/hooks/useIsChallengeAvailable';
import { trackEvent } from '@/libs/googleAnalytics/gaEvents';
import { useIsAccountLocaleApplied } from '@/libs/i18n/useIsAccountLocaleApplied';
import MyChallengeSection from '@/pages/my-page/components/MyChallengeSection/MyChallengeSection';
import MyChallengeSectionSkeleton from '@/pages/my-page/components/MyChallengeSection/MyChallengeSectionSkeleton';

export const Route = createFileRoute('/_bombom/_main/my/challenges')({
  component: ChallengesPage,
});

function ChallengesPage() {
  const isChallengeAvailable = useIsChallengeAvailable();
  const isAccountLocaleApplied = useIsAccountLocaleApplied();

  useEffect(() => {
    if (!isChallengeAvailable) return;

    trackEvent({
      category: 'MyPage',
      action: '나의 챌린지 탭 진입',
    });
  }, [isChallengeAvailable]);

  if (!isChallengeAvailable) {
    // 계정 언어가 한국어일 수 있어, 적용될 때까지 이동하지 않는다
    if (!isAccountLocaleApplied) return null;

    // 탭을 숨겨도 북마크·공유 링크로 들어올 수 있어 첫 탭으로 보낸다
    return <Navigate to="/my/profile" replace />;
  }

  return (
    <Suspense fallback={<MyChallengeSectionSkeleton />}>
      <MyChallengeSection />
    </Suspense>
  );
}
