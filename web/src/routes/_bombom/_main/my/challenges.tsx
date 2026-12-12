import { createFileRoute, Navigate } from '@tanstack/react-router';
import { Suspense, useEffect } from 'react';
import { useIsChallengeAvailable } from '@/hooks/useIsChallengeAvailable';
import { trackEvent } from '@/libs/googleAnalytics/gaEvents';
import MyChallengeSection from '@/pages/my-page/components/MyChallengeSection/MyChallengeSection';
import MyChallengeSectionSkeleton from '@/pages/my-page/components/MyChallengeSection/MyChallengeSectionSkeleton';

export const Route = createFileRoute('/_bombom/_main/my/challenges')({
  component: ChallengesPage,
});

function ChallengesPage() {
  const isChallengeAvailable = useIsChallengeAvailable();

  useEffect(() => {
    if (!isChallengeAvailable) return;

    trackEvent({
      category: 'MyPage',
      action: '나의 챌린지 탭 진입',
    });
  }, [isChallengeAvailable]);

  // 탭을 숨겨도 북마크·공유 링크로 들어올 수 있어 첫 탭으로 보낸다
  if (!isChallengeAvailable) return <Navigate to="/my/profile" replace />;

  return (
    <Suspense fallback={<MyChallengeSectionSkeleton />}>
      <MyChallengeSection />
    </Suspense>
  );
}
