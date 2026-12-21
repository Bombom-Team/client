import { theme } from '@bombom/shared';
import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useMatchRoute, useNavigate } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import InquiryChatPanel from './InquiryChatPanel';
import { queries } from '@/apis/queries';
import { useAuth } from '@/contexts/AuthContext';
import type { InquiryPanelView } from '@/types/inquiry';
import ChatBubbleDotsIcon from '#/assets/svg/chat-bubble-dots.svg';
import CloseIcon from '#/assets/svg/close.svg';

const PANEL_ID = 'inquiry-chat-panel';
const NOTICE_DURATION = 5000;

/**
 * PC에서 어느 화면에 있든 보던 화면을 떠나지 않고 문의할 수 있도록 띄우는 버튼과 문의 패널이다.
 * 모바일 회원은 프로필 메뉴로 고객센터에 들어가므로 노출하지 않는다.
 * 모바일 비회원은 프로필 메뉴가 없어 이 버튼이 유일한 진입점이므로 노출하고, 패널이 들어갈 폭이 없어 새 문의 화면으로 이동시킨다.
 */
const InquiryFloatingButton = () => {
  const { t } = useTranslation();
  const device = useDevice();
  const isPC = device === 'pc';
  const matchRoute = useMatchRoute();
  const navigate = useNavigate();
  const { isLoading: isAuthLoading, isLoggedIn } = useAuth();
  // 로그인 확인 중에는 회원에게 버튼이 잠깐 보였다 사라지지 않도록 비회원으로 보지 않는다.
  const isGuest = !isAuthLoading && !isLoggedIn;
  const { data: unreadStatus } = useQuery(queries.inquiryUnreadStatus());
  const isOnSupportPage = Boolean(matchRoute({ to: '/support', fuzzy: true }));
  // 읽기 노트 패널이 오른쪽 아래를 차지해 버튼이 메모 입력칸을 덮으므로 아티클 상세에서는 숨긴다
  const isOnArticleDetail =
    Boolean(matchRoute({ to: '/articles/$articleId' })) ||
    Boolean(matchRoute({ to: '/articles/guide/$guideId' }));
  // 비회원이 머무는 화면은 홈뿐이라 모바일에서는 홈에만 띄운다.
  // 비회원도 하단 탭으로 다른 화면에 갈 수는 있는데, 보관함 등은 같은 자리에 다른 플로팅 버튼이 있어 이 버튼을 덮는다.
  const isOnHome = Boolean(matchRoute({ to: '/' }));
  const isVisible =
    (isPC || (isGuest && isOnHome)) && !isOnSupportPage && !isOnArticleDetail;
  const hasUnread = Boolean(unreadStatus?.hasUnread);
  const [isNoticeOpen, setIsNoticeOpen] = useState(false);
  // 패널 상태를 레이아웃에 상주하는 이 컴포넌트가 가져, 화면을 옮겨 다니거나 패널이 숨겨져도 유지한다.
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isPanelClosing, setIsPanelClosing] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const floatingButtonRef = useRef<HTMLButtonElement>(null);
  // 사용자가 연 경우에만 포커스를 옮겨, 숨겨졌던 패널이 다시 보일 때 보던 화면의 포커스를 빼앗지 않는다.
  const shouldFocusPanelRef = useRef(false);
  // 마우스로 닫았을 때 버튼에 포커스를 주면 포커스 테두리가 보이므로 키보드로 닫은 경우에만 돌려준다.
  const shouldRestoreFocusRef = useRef(false);
  const [panelView, setPanelView] = useState<InquiryPanelView>({
    type: 'home',
  });
  const hadUnreadRef = useRef(false);

  // 안읽음이 없다가 생긴 순간에만 안내해, 화면을 옮겨 다닐 때마다 말풍선이 다시 뜨지 않게 한다.
  // 버튼이 보이지 않는 화면에서는 안내를 건너뛰되 직전 상태는 갱신하지 않아, 돌아왔을 때 한 번 더 안내한다.
  useEffect(() => {
    if (!hasUnread) {
      hadUnreadRef.current = false;
      setIsNoticeOpen(false);
      return;
    }

    if (!isVisible || hadUnreadRef.current) return;

    hadUnreadRef.current = true;
    setIsNoticeOpen(true);
  }, [hasUnread, isVisible]);

  useEffect(() => {
    if (!isNoticeOpen) return;

    const timerId = setTimeout(() => setIsNoticeOpen(false), NOTICE_DURATION);

    return () => clearTimeout(timerId);
  }, [isNoticeOpen]);

  // 키보드로 연 경우에도 바로 패널 안을 조작할 수 있도록 포커스를 패널로 옮긴다.
  useEffect(() => {
    if (!isPanelOpen || !shouldFocusPanelRef.current) return;

    shouldFocusPanelRef.current = false;
    panelRef.current?.focus();
  }, [isPanelOpen]);

  // 닫는 도중 패널이 숨겨지면 애니메이션 종료를 받을 수 없으므로 바로 닫힌 상태로 정리한다.
  useEffect(() => {
    if ((isVisible && isPC) || !isPanelClosing) return;

    setIsPanelOpen(false);
    setIsPanelClosing(false);
  }, [isVisible, isPC, isPanelClosing]);

  if (!isVisible) {
    return null;
  }

  // 패널을 연 채 창이 좁아져 PC가 아니게 되면 패널이 들어갈 폭이 없으므로 그리지 않는다.
  const isPanelShown = isPC && isPanelOpen;
  const isPanelExpanded = isPanelShown && !isPanelClosing;
  const buttonLabel = hasUnread
    ? t('header.inquiryUnread')
    : t('header.inquiry');

  const handleCloseNotice = () => {
    setIsNoticeOpen(false);
  };

  const handleTogglePanel = () => {
    setIsNoticeOpen(false);

    // 모바일 비회원은 문의하려고 누르는 경우라 고객센터를 거치지 않고 바로 새 문의를 연다.
    if (!isPC) {
      navigate({ to: '/support/inquiry/new' });
      return;
    }

    if (isPanelExpanded) {
      // 플로팅 버튼으로 닫으면 포커스가 이미 이 버튼에 있으므로 돌려줄 필요가 없다.
      shouldRestoreFocusRef.current = false;
      setIsPanelClosing(true);
      return;
    }

    shouldFocusPanelRef.current = true;
    setIsPanelOpen(true);
    setIsPanelClosing(false);
  };

  const handleClosePanel = (isKeyboardClose: boolean) => {
    shouldRestoreFocusRef.current = isKeyboardClose;
    setIsPanelClosing(true);
  };

  const handleClosePanelImmediately = () => {
    setIsPanelOpen(false);
    setIsPanelClosing(false);
  };

  // 키보드로 패널 안 닫기 버튼을 누르면 포커스가 문서 처음으로 떨어지므로 패널을 연 버튼으로 돌려준다.
  const handleCloseAnimationEnd = () => {
    handleClosePanelImmediately();

    if (!shouldRestoreFocusRef.current) return;

    shouldRestoreFocusRef.current = false;
    floatingButtonRef.current?.focus();
  };

  // 답변 도착 안내를 누르면 답변을 확인할 수 있도록 대화 목록으로 연다.
  const handleNoticeClick = () => {
    if (!isPC) {
      setIsNoticeOpen(false);
      navigate({ to: '/support/inquiry' });
      return;
    }

    setPanelView({ type: 'list' });
    shouldFocusPanelRef.current = true;
    setIsPanelOpen(true);
    setIsPanelClosing(false);
    setIsNoticeOpen(false);
  };

  return createPortal(
    <Container isPC={isPC}>
      {isNoticeOpen && !isPanelShown && (
        <Notice role="status">
          <NoticeButton type="button" onClick={handleNoticeClick}>
            {t('components.inquiry.unreadNotice')}
          </NoticeButton>
          <CloseButton
            type="button"
            aria-label={t('components.inquiry.closeNotice')}
            onClick={handleCloseNotice}
          >
            <CloseIcon
              width={16}
              height={16}
              fill={theme.colors.textSecondary}
            />
          </CloseButton>
        </Notice>
      )}

      {isPanelShown && (
        <InquiryChatPanel
          ref={panelRef}
          id={PANEL_ID}
          view={panelView}
          hasUnread={hasUnread}
          isClosing={isPanelClosing}
          onViewChange={setPanelView}
          onClose={handleClosePanel}
          onCloseAnimationEnd={handleCloseAnimationEnd}
          onLeave={handleClosePanelImmediately}
        />
      )}

      <FloatingButton
        ref={floatingButtonRef}
        isPC={isPC}
        type="button"
        aria-label={
          isPanelExpanded ? t('components.inquiry.close') : buttonLabel
        }
        aria-expanded={isPC ? isPanelExpanded : undefined}
        aria-controls={isPC ? PANEL_ID : undefined}
        onClick={handleTogglePanel}
      >
        {isPanelExpanded ? (
          <CloseIcon width={28} height={28} fill={theme.colors.white} />
        ) : (
          <ChatBubbleDotsIcon width={isPC ? 32 : 28} height={isPC ? 32 : 28} />
        )}
      </FloatingButton>
    </Container>,
    document.body,
  );
};

export default InquiryFloatingButton;

const Container = styled.div<{ isPC: boolean }>`
  position: fixed;
  right: ${({ isPC }) => (isPC ? '48px' : '20px')};
  bottom: ${({ isPC, theme }) =>
    isPC
      ? '48px'
      : `calc(${theme.heights.bottomNav} + ${theme.safeArea.bottom} + 24px)`};

  /* 패널을 연 채 페이지 모달이 뜨면 모달이 패널을 덮도록 모달(overlay)보다 낮춘다.
     패널 안 삭제·이미지 모달은 이 요소 안에서 그려지므로 여전히 패널 위에 뜬다. */
  z-index: ${({ theme }) => theme.zIndex.floating};

  display: flex;
  gap: 12px;
  flex-direction: column;
  align-items: flex-end;
`;

/**
 * 아래쪽 플로팅 버튼에서 나온 말풍선처럼 보이도록 오른쪽 아래에 꼬리를 붙인다.
 */
const Notice = styled.div`
  position: relative;
  padding: 12px 12px 12px 16px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgb(0 0 0 / 15%);

  display: flex;
  gap: 8px;
  align-items: center;

  background-color: ${({ theme }) => theme.colors.white};
  white-space: nowrap;

  &::after {
    position: absolute;
    right: 24px;
    bottom: -8px;
    border-top: 8px solid ${({ theme }) => theme.colors.white};
    border-right: 8px solid transparent;
    border-left: 8px solid transparent;

    content: '';
  }
`;

const NoticeButton = styled.button`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const CloseButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;

  line-height: 0;
`;

const FloatingButton = styled.button<{ isPC: boolean }>`
  width: ${({ isPC }) => (isPC ? '64px' : '56px')};
  height: ${({ isPC }) => (isPC ? '64px' : '56px')};
  border-radius: 50%;
  box-shadow: 0 4px 12px rgb(0 0 0 / 15%);

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.primaryBomBom};
  color: ${({ theme }) => theme.colors.white};

  transition: background-color 0.2s;

  &:hover {
    background-color: ${({ theme }) => theme.colors.primaryDark};
  }
`;
