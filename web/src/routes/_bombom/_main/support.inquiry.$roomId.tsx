import { theme } from '@bombom/shared';
import { ApiError } from '@bombom/shared/apis';
import { ChevronIcon, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { INQUIRY_ROOMS_QUERY_KEY } from '@/apis/inquiry/inquiry.query';
import { queries } from '@/apis/queries';
import Badge from '@/components/Badge/Badge';
import { useIntersectionTrigger } from '@/hooks/useIntersectionTrigger';
import { scaleByAppFontScale } from '@/libs/webview/appFontScale';
import InquiryMessageBubble from '@/pages/support/inquiry/components/InquiryMessageBubble';
import InquiryMessageDateDivider from '@/pages/support/inquiry/components/InquiryMessageDateDivider';
import InquiryMessageInput from '@/pages/support/inquiry/components/InquiryMessageInput';
import { useInquiryMessageDeleteMutation } from '@/pages/support/inquiry/hooks/useInquiryMessageDeleteMutation';
import { useInquiryMessageScroll } from '@/pages/support/inquiry/hooks/useInquiryMessageScroll';
import { useInquiryMessageSendMutation } from '@/pages/support/inquiry/hooks/useInquiryMessageSendMutation';
import { formatAssigneeLabel } from '@/pages/support/inquiry/utils/assignee';
import {
  INQUIRY_ROOM_STATUS_BADGE_VARIANTS,
  INQUIRY_ROOM_STATUS_LABELS,
} from '@/types/inquiry';
import { compareDates, formatDateToKorean } from '@/utils/date';
import type { SendInquiryMessageBody } from '@/apis/inquiry/inquiry.api';
import ClockIcon from '#/assets/svg/clock.svg';

export const Route = createFileRoute('/_bombom/_main/support/inquiry/$roomId')({
  head: () => ({
    meta: [
      { title: '봄봄 | 1:1 채팅 문의' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: InquiryRoomDetailPage,
});

function InquiryRoomDetailPage() {
  const { roomId: roomIdParam } = Route.useParams();
  const roomId = Number(roomIdParam);
  const isValidRoomId = !Number.isNaN(roomId);
  const device = useDevice();
  const isMobile = device !== 'pc';
  const queryClient = useQueryClient();
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const messageListRef = useRef<HTMLDivElement>(null);
  const {
    getScrollTarget,
    getScrollHeight,
    getScrollPosition,
    getViewportHeight,
    getDistanceFromBottom,
    scrollTo,
    scrollToBottom,
  } = useInquiryMessageScroll({ messageListRef });
  const hasScrolledToBottomRef = useRef(false);
  const prevScrollHeightRef = useRef<number | null>(null);
  const isSendingRef = useRef(false);
  const lastMessageIdRef = useRef<number | null>(null);
  const messageArrivalRef = useRef<{
    isFirstVisit: boolean;
    hasNewMessage: boolean;
  } | null>(null);
  const [hasNewMessageArrived, setHasNewMessageArrived] = useState(false);

  useEffect(() => {
    hasScrolledToBottomRef.current = false;
    prevScrollHeightRef.current = null;
    isSendingRef.current = false;
    lastMessageIdRef.current = null;
    messageArrivalRef.current = null;
    setHasNewMessageArrived(false);
  }, [roomId]);

  const { data: room, error: roomError } = useQuery({
    ...queries.inquiryRoom(roomId),
    enabled: isValidRoomId,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      const isAwaiting = status === 'UNCONFIRMED' || status === 'IN_PROGRESS';
      return isAwaiting ? 30000 : false;
    },
  });
  const isRoomNotFound =
    !isValidRoomId ||
    (roomError instanceof ApiError && roomError.status === 404);
  const isRoomFetchError = roomError != null && !isRoomNotFound;
  const isAwaitingMoreMessages =
    room?.status === 'UNCONFIRMED' || room?.status === 'IN_PROGRESS';

  const {
    data: messagePages,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchedAfterMount,
    isSuccess: isMessagesFetchSuccess,
  } = useInfiniteQuery({
    ...queries.inquiryMessages(roomId),
    enabled: isValidRoomId,
    refetchInterval: isAwaitingMoreMessages ? 10000 : false,
  });

  const messages = useMemo(
    () =>
      messagePages?.pages.flatMap((page) => page?.messages ?? []).reverse() ??
      [],
    [messagePages],
  );

  const isMessagesReady = isFetchedAfterMount && isMessagesFetchSuccess;

  // 메시지 변화를 감지해 "최초 방문"/"새 메시지 도착" 여부를 ref에 기록한다.
  useEffect(() => {
    if (!isMessagesReady) return;
    if (messages.length === 0) return;

    const latestMessageId = messages[messages.length - 1]?.id ?? null;
    const previousMessageId = lastMessageIdRef.current;
    const isFirstVisit = previousMessageId === null;
    lastMessageIdRef.current = latestMessageId;

    const hasNewMessage =
      !isFirstVisit &&
      latestMessageId !== null &&
      latestMessageId !== previousMessageId;

    messageArrivalRef.current = { isFirstVisit, hasNewMessage };
  }, [isMessagesReady, messages]);

  // 최초 방문이거나 새 메시지가 도착했을 때만 안읽음/목록/방상세 캐시를 갱신한다.
  useEffect(() => {
    if (!isMessagesReady) return;

    const messageArrival = messageArrivalRef.current;
    if (!messageArrival) return;
    if (!messageArrival.isFirstVisit && !messageArrival.hasNewMessage) return;

    queryClient.invalidateQueries({
      queryKey: queries.inquiryUnreadStatus().queryKey,
    });
    queryClient.invalidateQueries({
      queryKey: INQUIRY_ROOMS_QUERY_KEY,
    });
    queryClient.invalidateQueries({
      queryKey: queries.inquiryRoom(roomId).queryKey,
    });
  }, [isMessagesReady, messages, queryClient, roomId]);

  // 메시지 변화에 따른 스크롤 위치를 처리한다.
  useEffect(() => {
    if (!isMessagesReady) return;

    const messageArrival = messageArrivalRef.current;
    if (!messageArrival) return;

    if (!hasScrolledToBottomRef.current) {
      scrollToBottom();
      hasScrolledToBottomRef.current = true;
      return;
    }

    if (isSendingRef.current) {
      scrollToBottom();
      isSendingRef.current = false;
      return;
    }

    if (prevScrollHeightRef.current !== null) {
      const scrollHeightDiff = getScrollHeight() - prevScrollHeightRef.current;
      scrollTo(getScrollPosition() + scrollHeightDiff);
      prevScrollHeightRef.current = null;
      return;
    }

    if (messageArrival.hasNewMessage) {
      const wasNearBottom =
        getDistanceFromBottom() <= getViewportHeight() * 0.5;

      if (wasNearBottom) {
        scrollToBottom();
      } else {
        setHasNewMessageArrived(true);
      }
    }
  }, [
    isMessagesReady,
    messages,
    getDistanceFromBottom,
    getScrollHeight,
    getScrollPosition,
    getViewportHeight,
    scrollTo,
    scrollToBottom,
  ]);

  const handleScrollToBottom = () => {
    scrollToBottom();
    setHasNewMessageArrived(false);
  };

  useEffect(() => {
    if (!hasNewMessageArrived) return;

    const handleScroll = () => {
      if (getDistanceFromBottom() <= getViewportHeight() * 0.2) {
        setHasNewMessageArrived(false);
      }
    };

    const scrollTarget = getScrollTarget() ?? window;
    scrollTarget.addEventListener('scroll', handleScroll, { passive: true });
    return () => scrollTarget.removeEventListener('scroll', handleScroll);
  }, [
    hasNewMessageArrived,
    getDistanceFromBottom,
    getScrollTarget,
    getViewportHeight,
  ]);

  const { mutateAsync: mutateSendMessage, isPending: isSending } =
    useInquiryMessageSendMutation({ roomId });
  const { mutate: mutateDeleteMessage, isPending: isDeleting } =
    useInquiryMessageDeleteMutation({ roomId });

  const handleSendMessage = async (body: SendInquiryMessageBody) => {
    isSendingRef.current = true;
    try {
      await mutateSendMessage(body);
    } catch (error) {
      isSendingRef.current = false;
      throw error;
    }
  };

  const handleLoadMore = () => {
    prevScrollHeightRef.current = getScrollHeight();
    fetchNextPage();
  };

  useIntersectionTrigger({
    targetRef: loadMoreRef,
    enabled:
      hasScrolledToBottomRef.current &&
      Boolean(hasNextPage) &&
      !isFetchingNextPage,
    onIntersect: handleLoadMore,
  });

  const isRoomLoaded = room !== undefined;
  const canSendMessage = isAwaitingMoreMessages;

  return (
    <ChatCard isMobile={isMobile}>
      <Header isMobile={isMobile}>
        {isMobile && (
          <BackLink to="/support/inquiry">
            <ChevronIcon direction="left" width={20} height={20} />
            목록으로
          </BackLink>
        )}

        <HeaderRow>
          {room && (
            <HeaderTitleGroup>
              <CreatedAtText>
                {formatDateToKorean(new Date(room.createdAt ?? ''))}
              </CreatedAtText>
              <AssigneeText>
                {formatAssigneeLabel(room.assigneeNickname)}
              </AssigneeText>
            </HeaderTitleGroup>
          )}
          {room?.status && (
            <Badge
              text={INQUIRY_ROOM_STATUS_LABELS[room.status]}
              variant={INQUIRY_ROOM_STATUS_BADGE_VARIANTS[room.status]}
            />
          )}
        </HeaderRow>

        <ResponseTimeNotice>
          {/* clock.svg는 stroke 색이 하드코딩되어 있어 color 대신 stroke로 덮어쓴다 */}
          <ClockIcon
            width={16}
            height={16}
            stroke={theme.colors.textTertiary}
          />
          평일 10:00-18:00 운영, 보통 1영업일 안에 답변드려요
        </ResponseTimeNotice>
      </Header>

      <MessageList ref={messageListRef} isMobile={isMobile}>
        <LoadMoreTrigger ref={loadMoreRef} />
        {messages.map((message, index) => {
          const prevMessage = messages[index - 1];
          const messageDate = new Date(message.createdAt ?? '');
          const showDateDivider =
            !prevMessage ||
            compareDates(new Date(prevMessage.createdAt ?? ''), messageDate) !==
              0;

          return (
            <Fragment key={message.id}>
              {showDateDivider && (
                <InquiryMessageDateDivider date={messageDate} />
              )}
              <InquiryMessageBubble
                message={message}
                isOwnMessage={message.senderType === 'USER'}
                isMobile={isMobile}
                isDeletePending={isDeleting}
                onDelete={mutateDeleteMessage}
              />
            </Fragment>
          );
        })}
      </MessageList>

      {hasNewMessageArrived && (
        <NewMessageButton
          type="button"
          isMobile={isMobile}
          onClick={handleScrollToBottom}
        >
          새 메시지가 도착했어요
        </NewMessageButton>
      )}

      {isRoomNotFound ? (
        <ClosedNotice>문의를 찾을 수 없습니다.</ClosedNotice>
      ) : isRoomFetchError ? (
        <ClosedNotice>
          문의를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
        </ClosedNotice>
      ) : isRoomLoaded && !canSendMessage ? (
        <ClosedNotice>문의가 종료되었습니다.</ClosedNotice>
      ) : (
        <InquiryMessageInput
          roomId={roomId}
          disabled={!isRoomLoaded}
          isSubmitting={isSending}
          onSubmit={handleSendMessage}
        />
      )}
    </ChatCard>
  );
}

const ChatCard = styled.div<{ isMobile: boolean }>`

  /* 모바일에서는 헤더가 페이지를 기준으로 sticky 해야 하므로 overflow를 만들지 않는다 */
  overflow: ${({ isMobile }) => (isMobile ? 'visible' : 'hidden')};
  position: relative;
  width: 100%;
  height: ${({ isMobile }) => (isMobile ? 'auto' : '100%')};
  max-width: ${({ isMobile }) => (isMobile ? '800px' : 'none')};
  margin: 0 auto;
  padding: ${({ isMobile }) => (isMobile ? '0' : '0 20px')};

  display: flex;
  flex-direction: column;

  box-sizing: border-box;
`;

const Header = styled.div<{ isMobile: boolean }>`
  position: ${({ isMobile }) => (isMobile ? 'sticky' : 'static')};
  top: ${({ isMobile, theme }) =>
    isMobile
      ? `calc(${theme.heights.headerMobile} + ${theme.safeArea.top})`
      : `calc(${theme.heights.headerPC} + 40px)`};
  z-index: ${({ theme }) => theme.zIndex.panel};
  padding: 16px 0 12px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.stroke};

  display: flex;
  gap: 2px;
  flex-direction: column;

  background-color: ${({ theme }) => theme.colors.white};
`;

const BackLink = styled(Link)`
  margin-bottom: 8px;

  display: flex;
  gap: 2px;
  align-items: center;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};

  text-decoration: none;
`;

const HeaderTitleGroup = styled.div`
  display: flex;
  gap: 2px;
  flex-direction: column;
`;

const CreatedAtText = styled.span`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Bold};
`;

const AssigneeText = styled.span`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;

const HeaderRow = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
`;

const ResponseTimeNotice = styled.p`
  margin-top: 4px;

  display: flex;
  gap: 4px;
  align-items: center;
  justify-content: center;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};

  /* 앱에서 글자가 커지면 옆의 아이콘도 같은 비율로 키운다. */
  svg {
    width: ${scaleByAppFontScale(16)};
    height: ${scaleByAppFontScale(16)};

    flex-shrink: 0;
  }
`;

const MessageList = styled.div<{ isMobile: boolean }>`
  min-height: ${({ isMobile }) => (isMobile ? 'auto' : '0')};
  padding: 4px 0;

  display: flex;
  gap: 16px;
  flex: ${({ isMobile }) => (isMobile ? 'none' : '1')};
  flex-direction: column;

  overflow-y: ${({ isMobile }) => (isMobile ? 'visible' : 'auto')};
`;

const LoadMoreTrigger = styled.div`
  width: 100%;
  height: 1px;
`;

const ClosedNotice = styled.p`
  padding: 16px;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
  text-align: center;
`;

const NewMessageButton = styled.button<{ isMobile: boolean }>`
  position: ${({ isMobile }) => (isMobile ? 'fixed' : 'absolute')};
  top: 30%;
  left: 50%;
  z-index: ${({ theme }) => theme.zIndex.floating};
  padding: 8px 16px;
  border: none;
  border-radius: 999px;
  box-shadow: 0 4px 12px rgb(0 0 0 / 15%);

  background-color: ${({ theme }) => theme.colors.primaryBomBom};
  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme }) => theme.fonts.t4Bold};

  cursor: pointer;

  transform: translate(-50%, -50%);
`;
