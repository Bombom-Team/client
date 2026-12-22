import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import InquiryRoomListItem from '../InquiryRoomListItem';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import type { InquiryRoom } from '@/types/inquiry';

interface InquiryRoomListContentProps {
  rooms: InquiryRoom[];
  onSelectRoom?: (roomId: number) => void;
}

const InquiryRoomListContent = ({
  rooms,
  onSelectRoom,
}: InquiryRoomListContentProps) => {
  const { t } = useTranslation();

  useTrackedView('inquiry_list_viewed', { count: rooms.length }, true);
  if (rooms.length === 0) {
    return <EmptyState>{t('support.inquiry.empty')}</EmptyState>;
  }

  return (
    <RoomList>
      {rooms.map((room) => (
        <InquiryRoomListItem
          key={room.id}
          room={room}
          onSelect={onSelectRoom}
        />
      ))}
    </RoomList>
  );
};

export default InquiryRoomListContent;

const RoomList = styled.div`
  display: flex;
  flex-direction: column;
`;

const EmptyState = styled.p`
  padding: 48px 0;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t6Regular};
  text-align: center;
`;
