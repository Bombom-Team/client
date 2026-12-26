import { keyframes } from '@emotion/react';
import styled from '@emotion/styled';
import { createFileRoute } from '@tanstack/react-router';
import { Suspense, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { FiMessageSquare } from 'react-icons/fi';
import { Layout } from '@/components/Layout';
import { InquiryMemberHistoryPanel } from '@/pages/inquiries/InquiryMemberHistoryPanel';
import { InquiryNavLinks } from '@/pages/inquiries/InquiryNavLinks';
import { InquiryRoomDetailPanel } from '@/pages/inquiries/InquiryRoomDetailPanel';
import { InquiryRoomListPanel } from '@/pages/inquiries/InquiryRoomListPanel';
import type { InquiryRoom } from '@/types/inquiry';

export const Route = createFileRoute('/_admin/inquiries/rooms')({
  component: InquiryRoomsPage,
});

function InquiryRoomsPage() {
  // 선택한 방의 id와 표시용 정보를 함께 들고 있는다. 목록이 다시 조회되면
  // onSelectedRoomChange로 최신 값이 올라와 담당자·상태가 바뀌어도 어긋나지 않는다.
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<InquiryRoom | undefined>();

  // id와 방 정보를 같은 시점에 바꾼다. id만 먼저 바꾸면 새 상세 패널의 첫 렌더에
  // 이전 방의 문의자 이름·이메일이 들어가, 그 순간 누르면 엉뚱한 주소가 복사된다.
  const handleSelectRoom = (room: InquiryRoom) => {
    setSelectedRoomId(room.id);
    setSelectedRoom(room);
  };

  // 회원 이력의 이전 문의에서 옮겨 갈 때는 목록 정보가 없을 수 있다. 목록에 있는 방이면
  // 목록 패널이 onSelectedRoomChange로 채워 주고, 없으면 상세 응답만으로 보여준다.
  const handleSelectRoomById = (roomId: number) => {
    setSelectedRoomId(roomId);
    setSelectedRoom(undefined);
  };

  // 지운 방은 다시 조회할 수 없으므로 선택을 풀어 상세 패널을 닫는다.
  const handleRoomDeleted = () => {
    setSelectedRoomId(null);
    setSelectedRoom(undefined);
  };

  // 회원 이력은 채팅방 헤더의 프로필을 눌러 연다. 방을 옮겨도 열린 상태를 유지해
  // 같은 회원의 이전 문의를 이어서 볼 수 있게 한다.
  const [isMemberHistoryOpen, setIsMemberHistoryOpen] = useState(false);
  const isMemberHistoryVisible =
    isMemberHistoryOpen && canHaveMemberHistory(selectedRoom);

  return (
    <Layout
      title="문의 채팅방"
      rightAction={<InquiryNavLinks current="/inquiries/rooms" />}
    >
      <ErrorBoundary fallback={<div>에러가 발생했습니다.</div>}>
        <Suspense fallback={<RoomsSkeleton />}>
          <SplitContainer>
            <InquiryRoomListPanel
              selectedRoomId={selectedRoomId}
              onSelectRoom={handleSelectRoom}
              onSelectedRoomChange={setSelectedRoom}
            />
            {selectedRoomId !== null ? (
              <>
                <InquiryRoomDetailPanel
                  key={selectedRoomId}
                  roomId={selectedRoomId}
                  listRoom={selectedRoom}
                  onDeleted={handleRoomDeleted}
                  isMemberHistoryOpen={isMemberHistoryVisible}
                  onToggleMemberHistory={() =>
                    setIsMemberHistoryOpen((prev) => !prev)
                  }
                />
                {isMemberHistoryVisible && (
                  <InquiryMemberHistoryPanel
                    key={`history-${selectedRoomId}`}
                    roomId={selectedRoomId}
                    onClose={() => setIsMemberHistoryOpen(false)}
                    onSelectRoom={handleSelectRoomById}
                  />
                )}
              </>
            ) : (
              <DetailPlaceholder>
                <FiMessageSquare size={40} aria-hidden="true" />
                <PlaceholderText>왼쪽에서 문의를 선택하세요</PlaceholderText>
              </DetailPlaceholder>
            )}
          </SplitContainer>
        </Suspense>
      </ErrorBoundary>
    </Layout>
  );
}

// 비회원이나 탈퇴한 회원의 방은 보여줄 이력이 없으므로 패널 자리도 잡지 않는다.
// 목록 정보가 없으면 알 수 없으니 일단 띄우고, 응답의 member로 판단한다.
const canHaveMemberHistory = (room: InquiryRoom | undefined) =>
  room === undefined ||
  (room.inquirerType === 'MEMBER' && room.inquirerNickname !== null);

// 실제 화면과 같은 2단 골격을 유지해, 로딩이 끝나도 레이아웃이 튀지 않는다.
const RoomsSkeleton = () => {
  return (
    <SplitContainer role="status" aria-label="문의 목록 불러오는 중">
      <SkeletonListPanel>
        {Array.from({ length: 5 }, (_, index) => (
          <SkeletonRoomItem key={index}>
            <SkeletonCircle />
            <SkeletonLines>
              <SkeletonLine lineWidth="60%" />
              <SkeletonLine lineWidth="85%" />
            </SkeletonLines>
          </SkeletonRoomItem>
        ))}
      </SkeletonListPanel>
      <SkeletonDetailPanel />
    </SplitContainer>
  );
};

const shimmer = keyframes`
  from { opacity: 0.55; }
  to { opacity: 1; }
`;

const SkeletonListPanel = styled.div`
  width: 320px;
  min-width: 320px;
  border-right: 1px solid ${({ theme }) => theme.colors.gray200};
`;

const SkeletonRoomItem = styled.div`
  padding: ${({ theme }) => theme.spacing.md};
  border-bottom: 1px solid ${({ theme }) => theme.colors.gray100};

  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  align-items: flex-start;
`;

const SkeletonLines = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  flex: 1;
  flex-direction: column;
`;

const SkeletonBlock = styled.div`
  border-radius: ${({ theme }) => theme.borderRadius.sm};

  background-color: ${({ theme }) => theme.colors.gray100};

  animation: ${shimmer} 0.9s ease-in-out infinite alternate;
`;

const SkeletonCircle = styled(SkeletonBlock)`
  width: 36px;
  height: 36px;
  border-radius: ${({ theme }) => theme.borderRadius.full};

  flex-shrink: 0;
`;

// width는 유효한 HTML 속성이라 그대로 쓰면 Emotion이 DOM으로 흘린다. 다른 이름을 쓴다.
const SkeletonLine = styled(SkeletonBlock)<{ lineWidth: string }>`
  width: ${({ lineWidth }) => lineWidth};
  height: 8px;
`;

const SkeletonDetailPanel = styled.div`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.gray50};
`;

const SplitContainer = styled.div`
  overflow: hidden;

  /* 안쪽 헤더나 메시지가 길어도 이 상자를 넓히지 못하게 묶는다. 묶지 않으면
     상위 레이아웃까지 밀려 사이드바 옆 영역 전체가 오른쪽으로 흐른다. */
  width: 100%;
  height: calc(100vh - 64px - ${({ theme }) => theme.spacing.xl} * 2);
  max-width: 100%;
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  box-shadow: ${({ theme }) => theme.shadows.sm};

  display: flex;

  background-color: ${({ theme }) => theme.colors.white};
`;

const DetailPlaceholder = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.md};
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.gray50};
  color: ${({ theme }) => theme.colors.gray400};
`;

const PlaceholderText = styled.p`
  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.sm};
`;
