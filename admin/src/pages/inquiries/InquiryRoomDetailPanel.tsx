import styled from '@emotion/styled';
import {
  useQuery,
  useSuspenseInfiniteQuery,
  useSuspenseQuery,
} from '@tanstack/react-query';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { FiCheck, FiChevronRight, FiTrash2 } from 'react-icons/fi';
import { inquiryCategoriesQueries } from '@/apis/inquiries/inquiryCategories.query';
import {
  inquiryMessagesQueries,
  useDeleteInquiryMessageMutation,
  useUpdateInquiryMessageMutation,
} from '@/apis/inquiries/inquiryMessages.query';
import {
  inquiryRoomsQueries,
  useAssignInquiryRoomMutation,
  useDeleteInquiryRoomMutation,
  useIsInquiryRoomAssigneeChanging,
  useUnassignInquiryRoomMutation,
  useUpdateInquiryRoomCategoryMutation,
  useUpdateInquiryRoomStatusMutation,
} from '@/apis/inquiries/inquiryRooms.query';
import { membersQueries } from '@/apis/members/members.query';
import { formatDateDivider, isSameDay } from '@/lib/formatRelativeTime';
import { getRequesterIdentity } from '@/lib/inquiryDisplay';
import { CopyableText } from '@/pages/inquiries/CopyableText';
import { InquiryAvatar } from '@/pages/inquiries/InquiryAvatar';
import { InquiryMessageBubble } from '@/pages/inquiries/InquiryMessageBubble';
import { InquiryMessageInput } from '@/pages/inquiries/InquiryMessageInput';
import { INQUIRY_SUPER_PERMISSION } from '@/types/adminPermission';
import {
  CLOSED_INQUIRY_STATUSES,
  INQUIRY_STATUS_COLORS,
  OPEN_INQUIRY_STATUSES,
  INQUIRY_STATUS_LABELS,
  type InquiryMessage,
  type InquiryRoom,
  type InquiryStatus,
} from '@/types/inquiry';

interface InquiryRoomDetailPanelProps {
  roomId: number;
  // 목록 쿼리가 받아둔 방 정보. 상세 조회 응답에 문의자 닉네임·이메일이 없어
  // 필요하다. 목록이 갱신되면 이 값도 함께 바뀌어야 두 화면이 어긋나지 않는다.
  listRoom?: InquiryRoom;
  // 방을 지운 뒤 호출한다. 지운 방은 다시 조회할 수 없으므로 부모가 선택을 풀어 패널을 닫는다.
  onDeleted: () => void;
  // 옆에 회원 이력 패널이 열려 있는지. 열고 닫을 때 채팅 폭이 바뀐다.
  isMemberHistoryOpen: boolean;
  // 헤더의 프로필을 누르면 호출한다.
  onToggleMemberHistory: () => void;
}

const STATUS_OPTIONS: InquiryStatus[] = [
  ...OPEN_INQUIRY_STATUSES,
  ...CLOSED_INQUIRY_STATUSES,
];

// 떠 있는 "내가 담당하기" 버튼이 차지하는 높이(버튼 + 위아래 간격). 타임라인은 이만큼
// 아래 여백을 더 두어 마지막 메시지가 버튼에 가리지 않게 한다.
const FLOATING_BUTTON_SPACE = 80;

export function InquiryRoomDetailPanel({
  roomId,
  listRoom,
  onDeleted,
  isMemberHistoryOpen,
  onToggleMemberHistory,
}: InquiryRoomDetailPanelProps) {
  const { data: room } = useSuspenseQuery(inquiryRoomsQueries.detail(roomId));
  const { data: categories } = useSuspenseQuery(
    inquiryCategoriesQueries.list(),
  );
  const { data: admins } = useSuspenseQuery(
    membersQueries.list({ role: 'ADMIN', size: 100 }),
  );
  // 내 정보는 "내가 담당하기"·삭제 버튼에만 쓴다. 조회가 늦거나 실패해도 상세 화면은
  // 그대로 보이고 버튼만 숨도록 Suspense로 기다리지 않는다.
  const { data: me } = useQuery(membersQueries.me());

  const {
    data: messagePages,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useSuspenseInfiniteQuery(inquiryMessagesQueries.infiniteList(roomId));

  const { mutate: assignRoom } = useAssignInquiryRoomMutation();
  const { mutate: unassignRoom } = useUnassignInquiryRoomMutation();
  // 보낸 요청이 다시 조회까지 끝나기 전에는 화면의 담당자가 옛 값이다. 그 값으로 다시
  // 요청하면 내 첫 요청과 충돌해 실패하므로, 그동안은 담당자를 바꾸지 못하게 막는다.
  const isAssigneeChanging = useIsInquiryRoomAssigneeChanging(roomId);
  const { mutate: changeStatus } = useUpdateInquiryRoomStatusMutation();
  const { mutate: changeCategory } = useUpdateInquiryRoomCategoryMutation();
  const { mutate: updateMessage } = useUpdateInquiryMessageMutation();
  const { mutate: deleteMessage } = useDeleteInquiryMessageMutation();
  const { mutate: deleteRoom, isPending: isRoomDeleting } =
    useDeleteInquiryRoomMutation();

  const topSentinelRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sentinel = topSentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const isClosed = CLOSED_INQUIRY_STATUSES.includes(room.status);
  // "내가 담당하기"는 아직 아무도 맡지 않은 방에서만 띄운다. 다른 운영자가 맡은 방을
  // 한 번에 가져오지 않도록, 담당자 변경은 헤더의 담당자 셀렉트로만 한다. 종료된 방은
  // 답변할 수 없으므로 띄우지 않는다.
  const isAssignButtonVisible =
    me !== undefined && room.assigneeId === null && !isClosed;
  // 채팅방 삭제는 문의 최고 권한이 있는 운영자에게만 보여준다. 서버도 403으로 막는다.
  // 권한 목록이 없는 서버 응답(배포 전·롤백)에서도 화면이 깨지지 않게 permissions까지 확인한다.
  const canDeleteRoom =
    me?.permissions?.includes(INQUIRY_SUPER_PERMISSION) ?? false;

  // 상세 조회 응답에는 문의자 닉네임이 없다. 목록에서 받아온 값이 있으면 그것을 쓰고,
  // 없으면 상세 응답의 식별자만으로 표시한다.
  const requester = listRoom
    ? getRequesterIdentity(listRoom)
    : {
        name: room.memberId
          ? `회원 #${room.memberId}`
          : `비회원 (${room.guestId?.slice(0, 8) ?? '알 수 없음'})`,
        // 목록 값이 없어도 비회원 식별자는 복사할 수 있어야 한다.
        contact: room.guestId,
      };

  // 회원 방이면 프로필을 눌러 회원 이력을 볼 수 있다. 탈퇴한 회원은 이력이 없다.
  const canOpenMemberHistory =
    room.memberId !== null && listRoom?.inquirerNickname !== null;

  // 셀렉트 폭이 좁아 긴 이름은 잘린다. 잘린 값을 title로 볼 수 있게 미리 만든다.
  const assigneeName =
    admins.content.find((admin) => admin.id === room.assigneeId)?.nickname ??
    '담당자 미지정';
  const categoryName =
    categories.find((category) => category.id === room.categoryId)?.name ??
    '카테고리 없음';

  // 문의자 메시지는 모두 같은 사람이 보낸 것이라 방 정보의 이름을 그대로 쓴다.
  // 관리자 메시지에는 작성자 표시를 두지 않는다.
  const getSenderName = (message: InquiryMessage): string | undefined =>
    message.senderType === 'ADMIN' ? undefined : requester.name;

  // 서버는 최신순(id desc)으로 페이지를 내려주므로, 오래된 페이지가 뒤에 오도록 뒤집고
  // 각 페이지 내부도 오래된 메시지가 위로 오도록 뒤집어 시간 순으로 렌더링한다.
  const orderedMessages = [...messagePages.pages]
    .reverse()
    .flatMap((page) => [...page.messages].reverse());

  // 이전 메시지와 날짜(연-월-일)가 다르면 그 앞에 날짜 구분자를 끼워 넣는다.
  const timelineItems = orderedMessages.flatMap((message, index) => {
    const previousMessage = orderedMessages[index - 1];
    const needsDateDivider =
      !previousMessage ||
      !isSameDay(previousMessage.createdAt, message.createdAt);
    return needsDateDivider
      ? [
          {
            type: 'divider' as const,
            key: `divider-${message.id}`,
            date: message.createdAt,
          },
          { type: 'message' as const, key: message.id, message },
        ]
      : [{ type: 'message' as const, key: message.id, message }];
  });

  const latestMessageId = orderedMessages[orderedMessages.length - 1]?.id;

  // 최초 진입 시, 그리고 최신 메시지(끝쪽)가 새로 추가됐을 때만 맨 아래로 스크롤한다.
  // 위로 스크롤해서 과거 메시지를 불러온 경우(latestMessageId 불변)에는 스크롤 위치를 건드리지 않는다.
  useEffect(() => {
    const timeline = timelineRef.current;
    if (!timeline) return;
    timeline.scrollTop = timeline.scrollHeight;
  }, [latestMessageId]);

  // "내가 담당하기" 버튼은 내 정보를 받은 뒤 늦게 뜨면서 아래 여백을 늘린다. 맨 아래를 보고
  // 있었다면 늘어난 여백만큼 다시 내려 마지막 메시지가 버튼에 가리지 않게 하고, 과거 메시지를
  // 읽던 중이면 위치를 건드리지 않는다.
  useEffect(() => {
    const timeline = timelineRef.current;
    if (!timeline || !isAssignButtonVisible) return;
    const distanceFromBottom =
      timeline.scrollHeight - timeline.scrollTop - timeline.clientHeight;
    if (distanceFromBottom <= FLOATING_BUTTON_SPACE) {
      timeline.scrollTop = timeline.scrollHeight;
    }
  }, [isAssignButtonVisible]);

  // 스크롤 위치를 기억해 두었다가, 회원 이력 패널을 열고 닫아 채팅 폭이 바뀌면 다시 맞춘다.
  // 폭이 좁아지면 말풍선 줄이 늘어 맨 아래를 보던 화면이 위로 밀리기 때문이다.
  const isAtBottomRef = useRef(true);

  useEffect(() => {
    const timeline = timelineRef.current;
    if (!timeline) return;
    const handleScroll = () => {
      isAtBottomRef.current =
        timeline.scrollHeight - timeline.scrollTop - timeline.clientHeight <=
        FLOATING_BUTTON_SPACE;
    };
    timeline.addEventListener('scroll', handleScroll, { passive: true });
    return () => timeline.removeEventListener('scroll', handleScroll);
  }, []);

  useLayoutEffect(() => {
    const timeline = timelineRef.current;
    if (!timeline || !isAtBottomRef.current) return;
    timeline.scrollTop = timeline.scrollHeight;
  }, [isMemberHistoryOpen]);

  // 화면에서 본 담당자를 함께 보내, 그 사이 다른 운영자가 바꿨으면 서버가 거절하게 한다.
  // 실패 안내와 다시 조회는 mutation 훅이 맡는다. 셀렉트의 빈 값(null)은 "담당자 미지정"이다.
  const handleAssigneeChange = (assigneeId: number | null) => {
    if (isAssigneeChanging) return;
    const currentAssigneeId = room.assigneeId;

    if (assigneeId === null) {
      if (currentAssigneeId === null) return;
      unassignRoom({ roomId, currentAssigneeId });
      return;
    }

    assignRoom({ roomId, assigneeId, currentAssigneeId });
  };

  const handleAssignToMe = () => {
    if (!me) return;
    handleAssigneeChange(me.id);
  };

  const handleStatusChange = (status: InquiryStatus) => {
    changeStatus(
      { roomId, status },
      {
        onError: (error) => alert(`상태 변경 실패: ${error.message}`),
      },
    );
  };

  // 되돌리려면 상태 셀렉트에서 바꾸면 되므로 따로 확인하지 않고 바로 종료한다.
  const handleCloseRoom = () => {
    handleStatusChange('DONE');
  };

  const handleDeleteRoom = () => {
    if (
      !confirm(
        '채팅방을 삭제하시겠습니까? 메시지와 사진이 모두 삭제되며 복구할 수 없습니다.',
      )
    ) {
      return;
    }

    // 실패 안내는 mutation 훅이 맡는다.
    deleteRoom(roomId, { onSuccess: onDeleted });
  };

  const handleCategoryChange = (categoryId: number) => {
    changeCategory(
      { roomId, categoryId },
      {
        onError: (error) => alert(`카테고리 변경 실패: ${error.message}`),
      },
    );
  };

  const handleEditMessage = (messageId: number, content: string) => {
    updateMessage(
      { roomId, messageId, content },
      {
        onError: (error) => alert(`메시지 수정 실패: ${error.message}`),
      },
    );
  };

  const handleDeleteMessage = (messageId: number) => {
    deleteMessage(
      { roomId, messageId },
      {
        onError: (error) => alert(`메시지 삭제 실패: ${error.message}`),
      },
    );
  };

  return (
    <DetailContainer>
      <DetailHeader>
        <HeaderInfo>
          {canOpenMemberHistory ? (
            // 이름 버튼과 같은 동작이라 키보드·스크린리더는 이름 버튼 하나만 거치게 한다.
            <AvatarButton
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              onClick={onToggleMemberHistory}
            >
              <InquiryAvatar name={requester.name} />
            </AvatarButton>
          ) : (
            <InquiryAvatar name={requester.name} />
          )}
          <RequesterText>
            {canOpenMemberHistory ? (
              <ProfileButton
                type="button"
                title="회원 이력 보기"
                aria-expanded={isMemberHistoryOpen}
                onClick={onToggleMemberHistory}
              >
                <RoomIdentity title={requester.name}>
                  {requester.name}
                </RoomIdentity>
                <FiChevronRight aria-hidden="true" />
              </ProfileButton>
            ) : (
              <RoomIdentity title={requester.name}>
                {requester.name}
              </RoomIdentity>
            )}
            {/* 이메일은 복사해서 쓰는 일이 잦아 눌러서 바로 복사할 수 있게 한다. */}
            {requester.contact && <RequesterEmail value={requester.contact} />}
          </RequesterText>
        </HeaderInfo>
        <HeaderControls>
          <HeaderSelect
            aria-label="카테고리"
            title={categoryName}
            value={room.categoryId}
            onChange={(e) => handleCategoryChange(Number(e.target.value))}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </HeaderSelect>
          <HeaderSelect
            aria-label="담당자"
            title={assigneeName}
            value={room.assigneeId ?? ''}
            disabled={isAssigneeChanging}
            onChange={(e) =>
              handleAssigneeChange(
                e.target.value ? Number(e.target.value) : null,
              )
            }
          >
            <option value="">담당자 미지정</option>
            {admins.content.map((admin) => (
              <option key={admin.id} value={admin.id}>
                {admin.nickname}
              </option>
            ))}
          </HeaderSelect>
          <StatusSelectWrapper>
            <StatusDot $color={INQUIRY_STATUS_COLORS[room.status]} />
            <StatusSelect
              aria-label="상태"
              value={room.status}
              onChange={(e) =>
                handleStatusChange(e.target.value as InquiryStatus)
              }
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {INQUIRY_STATUS_LABELS[status]}
                </option>
              ))}
            </StatusSelect>
          </StatusSelectWrapper>
          {!isClosed && (
            <CloseRoomButton type="button" onClick={handleCloseRoom}>
              <FiCheck size={14} />
              종료
            </CloseRoomButton>
          )}
          {canDeleteRoom && (
            <DeleteRoomButton
              type="button"
              aria-label="채팅방 삭제"
              title="채팅방 삭제"
              disabled={isRoomDeleting}
              onClick={handleDeleteRoom}
            >
              <FiTrash2 size={16} />
            </DeleteRoomButton>
          )}
        </HeaderControls>
      </DetailHeader>

      <MessageTimeline
        ref={timelineRef}
        $hasFloatingButton={isAssignButtonVisible}
      >
        <div ref={topSentinelRef} />
        {isFetchingNextPage && (
          <LoadingMore>이전 메시지 불러오는 중...</LoadingMore>
        )}
        {timelineItems.map((item) =>
          item.type === 'divider' ? (
            <DateDivider key={item.key}>
              <DateDividerLabel>
                {formatDateDivider(item.date)}
              </DateDividerLabel>
            </DateDivider>
          ) : (
            <InquiryMessageBubble
              key={item.key}
              message={item.message}
              senderName={getSenderName(item.message)}
              onEdit={handleEditMessage}
              onDelete={handleDeleteMessage}
            />
          ),
        )}
      </MessageTimeline>

      {isClosed && (
        <ClosedNotice>
          종료된 문의입니다. 상태를 변경한 뒤 답변할 수 있습니다.
        </ClosedNotice>
      )}

      <ComposerArea>
        {/* 답변하기 직전에 바로 누를 수 있도록 입력창 위에 띄운다. */}
        {isAssignButtonVisible && (
          <AssignToMeButton
            type="button"
            disabled={isAssigneeChanging}
            onClick={handleAssignToMe}
          >
            내가 담당하기
          </AssignToMeButton>
        )}
        <InquiryMessageInput roomId={roomId} disabled={isClosed} />
      </ComposerArea>
    </DetailContainer>
  );
}

const DetailContainer = styled.div`
  min-width: 0;

  display: flex;
  flex: 1;
  flex-direction: column;
`;

const DetailHeader = styled.div`
  /* 내용이 길어도 헤더가 패널 밖으로 넘쳐 레이아웃을 밀어내지 않게 한다. */
  min-width: 0;
  padding: ${({ theme }) => theme.spacing.md} ${({ theme }) => theme.spacing.lg};
  border-bottom: 1px solid ${({ theme }) => theme.colors.gray200};

  display: flex;
  gap: ${({ theme }) => theme.spacing.md};
  align-items: center;
  justify-content: space-between;
`;

const HeaderInfo = styled.div`
  min-width: 0;

  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  align-items: center;
`;

const RequesterText = styled.div`
  min-width: 0;

  display: flex;
  flex-direction: column;
`;

const RoomIdentity = styled.span`
  overflow: hidden;

  color: ${({ theme }) => theme.colors.gray900};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  white-space: nowrap;

  text-overflow: ellipsis;
`;

const AvatarButton = styled.button`
  padding: 0;
  border: none;
  border-radius: ${({ theme }) => theme.borderRadius.full};

  display: flex;

  background: none;

  cursor: pointer;
`;

const ProfileButton = styled.button`
  min-width: 0;
  padding: 0;
  border: none;

  display: flex;
  gap: ${({ theme }) => theme.spacing.xs};
  align-items: center;

  background: none;
  color: ${({ theme }) => theme.colors.gray400};
  text-align: left;

  cursor: pointer;

  &:hover,
  &[aria-expanded='true'] {
    color: ${({ theme }) => theme.colors.primary};
  }

  &:hover > span {
    text-decoration: underline;
  }
`;

const RequesterEmail = styled(CopyableText)`
  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.xs};
`;

// 공간이 모자라면 셀렉트부터 줄어들게 둔다. 종료 버튼은 flex-shrink를 0으로 두어
// 항상 온전히 보인다.
const HeaderControls = styled.div`
  min-width: 0;

  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  align-items: center;
`;

const HeaderSelect = styled.select`

  /* flex 자식은 기본값이 min-width: auto라 내용보다 작아지지 않는다. 0으로 풀어
     공간이 모자랄 때 셀렉트가 줄어들게 한다. */
  min-width: 0;
  padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.sm};
  padding-right: 28px;
  border: 1px solid ${({ theme }) => theme.colors.gray200};
  border-radius: ${({ theme }) => theme.borderRadius.full};

  background-color: ${({ theme }) => theme.colors.gray50};
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
  background-position: right 6px center;
  background-repeat: no-repeat;
  background-size: 16px 16px;
  color: ${({ theme }) => theme.colors.gray700};
  font-weight: ${({ theme }) => theme.fontWeight.medium};
  font-size: ${({ theme }) => theme.fontSize.sm};

  appearance: none;
  cursor: pointer;

  transition: border-color 0.15s, background-color 0.15s;

  &:hover {
    background-color: ${({ theme }) => theme.colors.gray100};
  }

  &:focus {
    outline: none;

    background-color: ${({ theme }) => theme.colors.white};

    border-color: ${({ theme }) => theme.colors.primary};
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
`;

// 상담을 끝내는 동작이라 셀렉트와 구분되게 채워진 버튼으로 둔다.
const CloseRoomButton = styled.button`
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.md}`};
  border: none;
  border-radius: ${({ theme }) => theme.borderRadius.full};

  display: flex;
  gap: 4px;
  flex-shrink: 0;
  align-items: center;

  background-color: ${({ theme }) => theme.colors.gray800};
  color: ${({ theme }) => theme.colors.white};
  font-weight: ${({ theme }) => theme.fontWeight.medium};
  font-size: ${({ theme }) => theme.fontSize.sm};

  cursor: pointer;

  transition: background-color 0.15s;

  &:hover {
    background-color: ${({ theme }) => theme.colors.gray900};
  }
`;

// 되돌릴 수 없는 동작이라 평소에는 흐리게 두고, 올렸을 때만 위험 색으로 드러낸다.
const DeleteRoomButton = styled.button`
  padding: ${({ theme }) => theme.spacing.xs};
  border: none;
  border-radius: ${({ theme }) => theme.borderRadius.full};

  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;

  background-color: transparent;
  color: ${({ theme }) => theme.colors.gray500};

  cursor: pointer;

  transition: color 0.15s, background-color 0.15s;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  &:hover:not(:disabled) {
    background-color: ${({ theme }) => theme.colors.gray100};
    color: ${({ theme }) => theme.colors.error};
  }
`;

// 좌측 색점이 들어갈 자리만큼 패딩을 넓힌 상태 전용 셀렉트.
const StatusSelect = styled(HeaderSelect)`
  padding-left: 24px;
`;

// 상태 색점을 셀렉트 안쪽에 겹쳐 놓기 위한 래퍼.
const StatusSelectWrapper = styled.div`
  position: relative;

  display: flex;
  align-items: center;
`;

const StatusDot = styled('span', {
  shouldForwardProp: (prop) => prop !== '$color',
})<{ $color: string }>`
  position: absolute;
  left: 10px;
  width: 8px;
  height: 8px;
  border-radius: ${({ theme }) => theme.borderRadius.full};

  background-color: ${({ $color }) => $color};

  pointer-events: none;
`;

// 입력창 위에 떠 있는 버튼이 마지막 메시지를 가리지 않도록, 버튼이 있는 동안은
// 버튼 높이와 위아래 간격만큼 아래 여백을 더 둔다.
const MessageTimeline = styled('div', {
  shouldForwardProp: (prop) => prop !== '$hasFloatingButton',
})<{ $hasFloatingButton: boolean }>`
  padding: ${({ theme }) => theme.spacing.lg};
  padding-bottom: ${({ $hasFloatingButton, theme }) =>
    $hasFloatingButton ? `${FLOATING_BUTTON_SPACE}px` : theme.spacing.lg};

  display: flex;
  gap: ${({ theme }) => theme.spacing.md};
  flex: 1;
  flex-direction: column;

  background-color: ${({ theme }) => theme.colors.gray50};

  overflow-y: auto;
`;

const LoadingMore = styled.div`
  padding: ${({ theme }) => theme.spacing.sm};

  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.xs};
  text-align: center;
`;

const DateDivider = styled.div`
  margin: ${({ theme }) => theme.spacing.xs} 0;

  display: flex;
  justify-content: center;
`;

const DateDividerLabel = styled.span`
  padding: 4px 12px;
  border-radius: ${({ theme }) => theme.borderRadius.full};

  background-color: ${({ theme }) => theme.colors.gray100};
  color: ${({ theme }) => theme.colors.gray600};
  font-weight: ${({ theme }) => theme.fontWeight.medium};
  font-size: ${({ theme }) => theme.fontSize.xs};
`;

// 떠 있는 "내가 담당하기" 버튼의 기준 위치. 버튼은 이 영역 위(타임라인 하단)에 겹쳐 뜬다.
const ComposerArea = styled.div`
  position: relative;
`;

// 전송 버튼과 같은 primary 색으로 두고, 메시지 위에 떠 있음을 그림자로 드러낸다.
const AssignToMeButton = styled.button`
  position: absolute;
  right: ${({ theme }) => theme.spacing.lg};
  bottom: calc(100% + ${({ theme }) => theme.spacing.md});
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.lg}`};
  border: none;
  border-radius: ${({ theme }) => theme.borderRadius.full};
  box-shadow: ${({ theme }) => theme.shadows.lg};

  background-color: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.white};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  font-size: ${({ theme }) => theme.fontSize.sm};

  cursor: pointer;

  transition: background-color 0.15s;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  &:hover:not(:disabled) {
    background-color: ${({ theme }) => theme.colors.primaryHover};
  }
`;

const ClosedNotice = styled.div`
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.lg};

  background-color: ${({ theme }) => theme.colors.gray50};
  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.sm};
  text-align: center;
`;
