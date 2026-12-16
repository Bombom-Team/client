import { ApiError } from '@bombom/shared/apis';
import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import InquiryMessageBubble from './InquiryMessageBubble';
import InquiryMessageDateDivider from './InquiryMessageDateDivider';
import InquiryMessageInput from './InquiryMessageInput';
import { useInquiryMessageDeleteMutation } from '../hooks/useInquiryMessageDeleteMutation';
import { useInquiryMessageScroll } from '../hooks/useInquiryMessageScroll';
import { useInquiryMessageSendMutation } from '../hooks/useInquiryMessageSendMutation';
import { INQUIRY_ROOMS_QUERY_KEY } from '@/apis/inquiry/inquiry.query';
import { queries } from '@/apis/queries';
import Badge from '@/components/Badge/Badge';
import { useIntersectionTrigger } from '@/hooks/useIntersectionTrigger';
import { useLocale } from '@/libs/i18n/useLocale';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { useLoadMoreTracking } from '@/libs/posthog/useLoadMoreTracking';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import { INQUIRY_ROOM_STATUS_BADGE_VARIANTS } from '@/types/inquiry';
import { compareDates, formatLongDate } from '@/utils/date';
import type { InquiryChatFrame } from '../types/inquiryChat';
import type { SendInquiryMessageBody } from '@/apis/inquiry/inquiry.api';

interface InquiryChatRoomProps {
  roomId: number;
  layout: InquiryChatFrame;
}

/**
 * 문의 채팅방의 메시지 조회·전송·삭제와 스크롤을 담당한다.
 * 문의 화면과 PC 플로팅 패널이 함께 쓰며, 바깥 틀은 layout으로 받는다.
 */
const InquiryChatRoom = ({ roomId, layout: Layout }: InquiryChatRoomProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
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

  useTrackedView('inquiry_room_viewed', {}, !!room && !!messagePages);
  useLoadMoreTracking({
    listKey: String(roomId),
    pageCount: messagePages?.pages.length ?? 0,
    properties: {},
  });
  const handleScrollToBottom = () => {
    trackPostHogEvent('inquiry_latest_clicked', {});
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
    <Layout
      header={
        <>
          {room && (
            <HeaderTitleGroup>
              <CreatedAtText>
                {formatLongDate(new Date(room.createdAt ?? ''), locale)}
              </CreatedAtText>
              <AssigneeText>
                {t('support.inquiry.assignee', {
                  name:
                    room.assigneeNickname ?? t('support.inquiry.unassigned'),
                })}
              </AssigneeText>
            </HeaderTitleGroup>
          )}
          {room?.status && (
            <Badge
              text={t(`support.inquiry.status.${room.status}`)}
              variant={INQUIRY_ROOM_STATUS_BADGE_VARIANTS[room.status]}
            />
          )}
        </>
      }
      footer={
        isRoomNotFound ? (
          <ClosedNotice>{t('support.inquiry.notFound')}</ClosedNotice>
        ) : isRoomFetchError ? (
          <ClosedNotice>{t('support.inquiry.loadFailed')}</ClosedNotice>
        ) : isRoomLoaded && !canSendMessage ? (
          <ClosedNotice>{t('support.inquiry.closed')}</ClosedNotice>
        ) : (
          <InquiryMessageInput
            disabled={!isRoomLoaded}
            isSubmitting={isSending}
            onSubmit={handleSendMessage}
          />
        )
      }
    >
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
          {t('support.inquiry.newMessage')}
        </NewMessageButton>
      )}
    </Layout>
  );
};

export default InquiryChatRoom;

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
