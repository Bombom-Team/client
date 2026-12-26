import {
  createFileRoute,
  Outlet,
  useNavigate,
  useRouterState,
} from '@tanstack/react-router';
import { useEffect, useRef } from 'react';
import AppInstallPromptModal from '@/components/AppInstallPromptModal/AppInstallPromptModal';
import ChallengeStartModal from '@/components/ChallengeStartModal/ChallengeStartModal';
import InquiryFloatingButton from '@/components/InquiryFloatingButton/InquiryFloatingButton';
import BomBomPageLayout from '@/components/PageLayout/BomBomPageLayout';
import SignupSourceModal from '@/components/SignupSourceModal/SignupSourceModal';
import { useAuth } from '@/contexts/AuthContext';
import { useIsChallengeAvailable } from '@/hooks/useIsChallengeAvailable';
import { useSignupSourceModal } from '@/hooks/useSignupSourceModal';
import { useWebViewRegisterToken } from '@/libs/webview/useWebViewRegisterToken';

export const Route = createFileRoute('/_bombom')({
  component: RouteComponent,
});

function RouteComponent() {
  useWebViewRegisterToken();
  const { isLoading, isLoggedIn } = useAuth();
  const signupSourceModal = useSignupSourceModal();
  const isChallengeAvailable = useIsChallengeAvailable();
  // 가입 경로 모달이 떠 있거나 띄울지 확인하는 동안에는 다른 모달을 띄우지 않는다.
  const shouldHoldOtherModals =
    isLoading || signupSourceModal.isChecking || signupSourceModal.isOpen;
  const navigate = useNavigate();
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const isFirstVisitRef = useRef(true);
  // 영어 화면의 챌린지 준비 중 안내는 비로그인으로 챌린지 링크를 연 사용자도 볼 수 있게 한다
  // 공지 API는 비로그인도 조회할 수 있어 공지 목록·상세도 막지 않는다
  // 랭킹은 연령별 뉴스레터 순위와 내 기록만 로그인이 필요하다
  const isGuestAccessible =
    pathname === '/' ||
    pathname === '/ranking' ||
    pathname.startsWith('/support') ||
    pathname.startsWith('/notice') ||
    (!isChallengeAvailable && pathname === '/challenge');
  const isWaitingForAuth =
    isFirstVisitRef.current && !isGuestAccessible && !isLoggedIn;

  useEffect(() => {
    if (isLoading || !isFirstVisitRef.current) return;
    isFirstVisitRef.current = false;

    if (!isLoggedIn && !isGuestAccessible) {
      void navigate({ to: '/', replace: true });
    }
  }, [isLoading, isLoggedIn, isGuestAccessible, navigate]);

  return (
    <BomBomPageLayout>
      {!isWaitingForAuth && <Outlet />}
      <SignupSourceModal
        modalRef={signupSourceModal.modalRef}
        isOpen={signupSourceModal.isOpen}
        closeModal={signupSourceModal.closeModal}
      />
      {!shouldHoldOtherModals && isChallengeAvailable && (
        <ChallengeStartModal />
      )}
      {!shouldHoldOtherModals && <AppInstallPromptModal />}

      <InquiryFloatingButton />
    </BomBomPageLayout>
  );
}
