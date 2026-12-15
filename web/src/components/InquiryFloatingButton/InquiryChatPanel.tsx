import { theme } from '@bombom/shared';
import { ChevronIcon } from '@bombom/shared/ui-web';
import { keyframes } from '@emotion/react';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import InquiryPanelChatLayout from './InquiryPanelChatLayout';
import InquiryPanelHome from './InquiryPanelHome';
import UnreadDot from '@/components/UnreadDot/UnreadDot';
import InquiryChatRoom from '@/pages/support/inquiry/components/InquiryChatRoom';
import InquiryNewChat from '@/pages/support/inquiry/components/InquiryNewChat';
import PCInquiryRoomList from '@/pages/support/inquiry/components/InquiryRoomList/PCInquiryRoomList';
import { isModifiedClick } from '@/utils/mouseEvent';
import type { InquiryPanelView } from '@/types/inquiry';
import type { AnimationEvent, MouseEvent, Ref } from 'react';
import ChatBubbleDotsFilledIcon from '#/assets/svg/chat-bubble-dots-filled.svg';
import ChatBubbleDotsIcon from '#/assets/svg/chat-bubble-dots.svg';
import CloseIcon from '#/assets/svg/close.svg';
import HomeFilledIcon from '#/assets/svg/home-filled.svg';
import HomeIcon from '#/assets/svg/home.svg';

interface InquiryChatPanelProps {
  ref?: Ref<HTMLDivElement>;
  id: string;
  view: InquiryPanelView;
  hasUnread: boolean;
  isClosing: boolean;
  onViewChange: (view: InquiryPanelView) => void;
  onClose: (isKeyboardClose: boolean) => void;
  onCloseAnimationEnd: () => void;
  onLeave: () => void;
}

/**
 * PC 플로팅 버튼으로 여는 문의 패널이다. 보던 화면을 떠나지 않고 문의를 주고받는다.
 * 화면 상태는 부모가 가지고 있어, 패널이 잠시 숨겨졌다 다시 보여도 보던 화면을 유지한다.
 */
const InquiryChatPanel = ({
  ref,
  id,
  view,
  hasUnread,
  isClosing,
  onViewChange,
  onClose,
  onCloseAnimationEnd,
  onLeave,
}: InquiryChatPanelProps) => {
  const { t } = useTranslation();
  const isTabView = view.type === 'home' || view.type === 'list';

  const handleBack = () => {
    onViewChange(view.type === 'room' ? { type: 'list' } : { type: 'home' });
  };

  const handleStartInquiry = () => {
    onViewChange({ type: 'new' });
  };

  const handleSelectRoom = (roomId: number) => {
    onViewChange({ type: 'room', roomId });
  };

  // 새 탭으로 연 경우 현재 탭은 화면을 떠나지 않으므로 보던 패널을 유지한다.
  // 이동한 화면에서는 패널이 숨겨지므로 닫는 애니메이션 없이 바로 닫는다.
  const handleLeavePanel = (event: MouseEvent<HTMLAnchorElement>) => {
    if (isModifiedClick(event)) return;

    onLeave();
  };

  // 키보드(Enter·Space)로 누른 click은 detail이 0이다. 마우스로 닫은 경우와 구분해 포커스 복귀 여부를 정한다.
  const handleCloseClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClose(event.detail === 0);
  };

  // 안쪽 요소의 애니메이션 종료도 전달되므로 패널 자신의 닫기 애니메이션만 처리한다.
  const handleAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || !isClosing) return;

    onCloseAnimationEnd();
  };

  return (
    <Container
      ref={ref}
      id={id}
      tabIndex={-1}
      role="dialog"
      aria-label={t('header.inquiry')}
      isClosing={isClosing}
      onAnimationEnd={handleAnimationEnd}
    >
      <Header>
        {!isTabView && (
          <IconButton
            type="button"
            aria-label={t('components.inquiry.back')}
            onClick={handleBack}
          >
            <ChevronIcon direction="left" width={20} height={20} />
          </IconButton>
        )}
        <Title>{t('header.inquiry')}</Title>

        <HeaderActions>
          <IconButton
            type="button"
            aria-label={t('components.inquiry.close')}
            onClick={handleCloseClick}
          >
            <CloseIcon
              width={20}
              height={20}
              fill={theme.colors.textSecondary}
            />
          </IconButton>
        </HeaderActions>
      </Header>

      <Body>
        {view.type === 'home' && (
          <InquiryPanelHome
            onStartInquiry={handleStartInquiry}
            onLeavePanel={handleLeavePanel}
          />
        )}
        {view.type === 'list' && (
          <ListArea>
            <PCInquiryRoomList onSelectRoom={handleSelectRoom} />
          </ListArea>
        )}
        {view.type === 'new' && (
          <InquiryNewChat
            layout={InquiryPanelChatLayout}
            onCreated={handleSelectRoom}
          />
        )}
        {view.type === 'room' && (
          <InquiryChatRoom
            key={view.roomId}
            roomId={view.roomId}
            layout={InquiryPanelChatLayout}
          />
        )}
      </Body>

      {isTabView && (
        <TabBar>
          <TabButton
            type="button"
            aria-pressed={view.type === 'home'}
            isSelected={view.type === 'home'}
            onClick={() => onViewChange({ type: 'home' })}
          >
            {view.type === 'home' ? (
              <HomeFilledIcon width={24} height={24} />
            ) : (
              <HomeIcon width={24} height={24} />
            )}
            {t('components.inquiry.home')}
          </TabButton>
          <TabButton
            type="button"
            aria-pressed={view.type === 'list'}
            aria-label={
              hasUnread ? t('components.inquiry.chatUnread') : undefined
            }
            isSelected={view.type === 'list'}
            onClick={() => onViewChange({ type: 'list' })}
          >
            <TabIconWrapper>
              {view.type === 'list' ? (
                <ChatBubbleDotsFilledIcon width={24} height={24} />
              ) : (
                <ChatBubbleDotsIcon width={24} height={24} />
              )}
              {hasUnread && <UnreadDot />}
            </TabIconWrapper>
            {t('components.inquiry.chat')}
          </TabButton>
        </TabBar>
      )}
    </Container>
  );
};

export default InquiryChatPanel;

const panelEnter = keyframes`
  from {
    opacity: 0;
    transform: translateY(24px);
  }

  to {
    opacity: 1;
    transform: none;
  }
`;

const panelExit = keyframes`
  from {
    opacity: 1;
    transform: none;
  }

  to {
    opacity: 0;
    transform: translateY(24px);
  }
`;

/**
 * 공유 Modal이 portal 없이 position: fixed로 그려지므로, transform이 남으면 패널 안 모달이 패널에 갇힌다.
 * 그래서 여는 애니메이션은 끝난 뒤 transform을 남기지 않고, 닫는 애니메이션만 끝 상태를 유지한다.
 * 움직임을 줄이는 설정에서도 닫기 완료(animationend)는 받아야 하므로 애니메이션을 없애지 않고 짧게 줄인다.
 */
const Container = styled.div<{ isClosing: boolean }>`
  overflow: hidden;
  width: 400px;

  /* 화면이 낮아도 상단 헤더(헤더 + 위쪽 바 40px)를 덮지 않도록, 버튼 영역(124px)과 헤더 아래 여백(16px)을 뺀다 */
  height: ${({ theme }) =>
    `min(640px, calc(100dvh - 124px - (${theme.heights.headerPC} + 40px) - 16px))`};
  border-radius: 16px;
  box-shadow: 0 8px 24px rgb(0 0 0 / 16%);

  display: flex;
  flex-direction: column;

  background-color: ${({ theme }) => theme.colors.white};

  animation: ${({ isClosing }) => (isClosing ? panelExit : panelEnter)}
    ${({ isClosing }) => (isClosing ? '0.16s ease-in forwards' : '0.28s cubic-bezier(0.2, 0.8, 0.2, 1)')};

  @media (prefers-reduced-motion: reduce) {
    animation-duration: 1ms;
  }
`;

const Header = styled.div`
  padding: 12px 12px 12px 16px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};

  display: flex;
  gap: 4px;
  align-items: center;
`;

const Title = styled.h2`
  flex: 1;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Bold};
`;

const HeaderActions = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;
`;

const IconButton = styled.button`
  width: 32px;
  height: 32px;
  border-radius: 8px;

  display: flex;
  align-items: center;
  justify-content: center;

  color: ${({ theme }) => theme.colors.textSecondary};

  &:hover {
    background-color: ${({ theme }) => theme.colors.backgroundHover};
  }
`;

const Body = styled.div`
  overflow: hidden;
  min-height: 0;

  display: flex;
  flex: 1;
  flex-direction: column;
`;

const ListArea = styled.div`
  padding: 0 4px;

  flex: 1;

  overflow-y: auto;

  overscroll-behavior: contain;
`;

const TabBar = styled.div`
  border-top: 1px solid ${({ theme }) => theme.colors.dividers};
  display: flex;
`;

const TabIconWrapper = styled.span`
  position: relative;
  display: flex;
`;

const TabButton = styled.button<{ isSelected: boolean }>`
  padding: 8px 0;

  display: flex;
  gap: 4px;
  flex: 1;
  flex-direction: column;
  align-items: center;

  color: ${({ isSelected, theme }) =>
    isSelected ? theme.colors.textPrimary : theme.colors.textTertiary};
  font: ${({ theme, isSelected }) =>
    isSelected ? theme.fonts.t3Bold : theme.fonts.t3Regular};
`;
