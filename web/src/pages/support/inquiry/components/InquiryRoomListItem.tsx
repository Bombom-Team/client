import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { Link, useMatchRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import Badge from '@/components/Badge/Badge';
import { useLocale } from '@/libs/i18n/useLocale';
import { INQUIRY_ROOM_STATUS_BADGE_VARIANTS } from '@/types/inquiry';
import { convertRelativeTime } from '@/utils/date';
import { isModifiedClick } from '@/utils/mouseEvent';
import type { InquiryRoom } from '@/types/inquiry';
import type { MouseEvent } from 'react';

interface InquiryRoomListItemProps {
  room: InquiryRoom;
  onSelect?: (roomId: number) => void;
}

/**
 * onSelect를 넘기면 문의 화면으로 이동하지 않고 콜백으로 채팅방을 알린다(PC 플로팅 패널).
 */
const InquiryRoomListItem = ({ room, onSelect }: InquiryRoomListItemProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  const device = useDevice();
  const isMobile = device !== 'pc';
  const matchRoute = useMatchRoute();
  const isSelected = Boolean(
    matchRoute({
      to: '/support/inquiry/$roomId',
      params: { roomId: String(room.id) },
    }),
  );
  const hasUnread = Boolean(room.hasUnreadMessage);
  const lastMessage = room.lastMessage;
  const lastMessageText = lastMessage
    ? lastMessage.content?.trim() || t('support.inquiry.imageOnly')
    : null;
  // senderType이 비어 있으면 어드민 메시지를 내 메시지로 오인하지 않도록 USER를 양성 조건으로 둔다
  const senderName =
    lastMessage?.senderType === 'USER'
      ? t('support.inquiry.me')
      : (lastMessage?.adminNickname ?? t('support.inquiry.adminFallbackName'));
  const listDate = lastMessage?.createdAt ?? room.createdAt;

  // 새 탭으로 열기 같은 수정 키 클릭은 링크 기본 동작에 맡기고, 일반 클릭만 콜백으로 처리한다.
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!onSelect || room.id === undefined) return;
    if (isModifiedClick(event)) return;

    event.preventDefault();
    onSelect(room.id);
  };

  return (
    <Container
      to={`/support/inquiry/${room.id}`}
      onClick={handleClick}
      isSelected={isSelected}
      isMobile={isMobile}
    >
      <ContentColumn>
        <TopRow>
          <BadgeGroup>
            {room.status && (
              <Badge
                text={t(`support.inquiry.status.${room.status}`)}
                variant={INQUIRY_ROOM_STATUS_BADGE_VARIANTS[room.status]}
              />
            )}
            <AssigneeName hasUnread={hasUnread}>
              {t('support.inquiry.assignee', {
                name: room.assigneeNickname ?? t('support.inquiry.unassigned'),
              })}
            </AssigneeName>
          </BadgeGroup>
          <DateGroup>
            <CreatedAt hasUnread={hasUnread}>
              {convertRelativeTime(listDate ?? '', locale)}
            </CreatedAt>
            {hasUnread && (
              <UnreadDot role="img" aria-label={t('support.inquiry.unread')} />
            )}
          </DateGroup>
        </TopRow>
        <LastMessageText hasUnread={hasUnread}>
          {lastMessageText ? (
            <>
              <SenderName>{senderName}:</SenderName> {lastMessageText}
            </>
          ) : (
            t('support.inquiry.message.placeholder')
          )}
        </LastMessageText>
      </ContentColumn>
    </Container>
  );
};

export default InquiryRoomListItem;

const Container = styled(Link, {
  shouldForwardProp: (prop) => prop !== 'isSelected' && prop !== 'isMobile',
})<{ isSelected: boolean; isMobile: boolean }>`
  padding: ${({ isMobile }) => (isMobile ? '16px 4px' : '16px 16px 16px 12px')};

  /* 모바일은 목록과 채팅방이 다른 화면이라 선택 상태를 표시하지 않는다 */
  border-left: ${({ theme, isSelected, isMobile }) => {
    if (isMobile) return '0 solid transparent';
    return `4px solid ${isSelected ? theme.colors.primaryBomBom : 'transparent'}`;
  }};

  display: flex;
  align-items: center;

  /* 상태 배지 배경(primaryInfo)과 같은 색을 쓰면 배지 형태가 묻히므로 중립색으로 구분한다 */
  background-color: ${({ theme, isSelected, isMobile }) =>
    isSelected && !isMobile ? theme.colors.backgroundHover : 'transparent'};

  text-decoration: none;

  &:not(:first-of-type) {
    border-top: 1px solid ${({ theme }) => theme.colors.dividers};
  }
`;

const ContentColumn = styled.div`
  overflow: hidden;
  width: 100%;

  display: flex;
  gap: 4px;
  flex-direction: column;
`;

const TopRow = styled.div`
  display: flex;
  gap: 8px;
  align-items: flex-start;
  justify-content: space-between;
`;

const BadgeGroup = styled.div`
  overflow: hidden;
  min-height: 32px;

  display: flex;
  gap: 8px;
  align-items: center;
`;

const AssigneeName = styled.span<{ hasUnread: boolean }>`
  overflow: hidden;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme, hasUnread }) =>
    hasUnread ? theme.fonts.t5Bold : theme.fonts.t5Regular};
  white-space: nowrap;

  text-overflow: ellipsis;
`;

/**
 * 안읽음 점이 생겨도 행 높이가 달라지지 않도록 점이 차지할 높이를 항상 확보한다.
 */
const DateGroup = styled.div`
  min-height: 32px;

  display: flex;
  gap: 4px;
  flex-direction: column;
  flex-shrink: 0;
  align-items: flex-end;
`;

const UnreadDot = styled.span`
  width: 8px;
  height: 8px;
  border-radius: 50%;

  background-color: ${({ theme }) => theme.colors.primaryBomBom};
`;

/* 상태 배지의 좌측 패딩만큼 들여써서 배지 글자와 세로선을 맞춘다 */
const LastMessageText = styled.p<{ hasUnread: boolean }>`
  overflow: hidden;
  min-height: 20px;
  padding-left: 8px;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme, hasUnread }) =>
    hasUnread ? theme.fonts.t5Bold : theme.fonts.t5Regular};
  white-space: nowrap;

  text-overflow: ellipsis;
`;

/**
 * 굵기는 안읽음 여부를 나타내는 신호로만 쓰기 위해 부모(LastMessageText)의 굵기를 그대로 따른다.
 */
const SenderName = styled.span`
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const CreatedAt = styled.span<{ hasUnread: boolean }>`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme, hasUnread }) =>
    hasUnread ? theme.fonts.t5Bold : theme.fonts.t5Regular};
  white-space: nowrap;
`;
