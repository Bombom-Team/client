import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import NoticeCategoryLabel from './NoticeCategoryLabel';
import { isNewNotice } from '../utils/noticeDate';
import { formatDate } from '@/utils/date';
import type { NoticeResponse } from '@/apis/notice/notice.api';

interface NoticeListItemProps {
  notice: NoticeResponse;
  isPinned?: boolean;
}

const NoticeListItem = ({ notice, isPinned = false }: NoticeListItemProps) => {
  const { t } = useTranslation();
  const device = useDevice();
  const isMobile = device !== 'pc';
  const date = formatDate(new Date(notice.createdAt));

  return (
    <Container isPinned={isPinned}>
      <ItemLink to={`/notice/${notice.noticeId}`} isMobile={isMobile}>
        {isMobile ? (
          <MetaRow>
            <NoticeCategoryLabel categoryName={notice.categoryName} />
            <MetaText isMobile={isMobile}>{date}</MetaText>
          </MetaRow>
        ) : (
          <NoticeCategoryLabel categoryName={notice.categoryName} />
        )}

        <TitleRow>
          <Title isMobile={isMobile}>{notice.title}</Title>
          {isNewNotice(notice.createdAt) && (
            <NewBadge role="img" aria-label={t('notice.newNotice')}>
              N
            </NewBadge>
          )}
        </TitleRow>

        {!isMobile && <MetaText isMobile={isMobile}>{date}</MetaText>}
      </ItemLink>
    </Container>
  );
};

export default NoticeListItem;

const Container = styled.li<{ isPinned: boolean }>`
  border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};

  display: grid;

  background-color: ${({ theme, isPinned }) =>
    isPinned ? theme.colors.backgroundHover : 'transparent'};

  grid-column: 1 / -1;
  grid-template-columns: subgrid;
`;

// PC는 목록(ul)의 칸을 subgrid로 이어받아 행마다 태그·날짜 칸 너비를 맞춘다
const ItemLink = styled(Link, {
  shouldForwardProp: (prop) => prop !== 'isMobile',
})<{ isMobile: boolean }>`
  padding: ${({ isMobile }) => (isMobile ? '20px 16px' : '20px 24px')};

  display: grid;
  gap: ${({ isMobile }) => (isMobile ? '8px' : '24px')};
  align-items: center;

  color: ${({ theme }) => theme.colors.textPrimary};

  grid-column: 1 / -1;
  grid-template-columns: ${({ isMobile }) =>
    isMobile ? 'minmax(0, 1fr)' : 'subgrid'};
`;

const MetaRow = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const MetaText = styled.span<{ isMobile: boolean }>`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme, isMobile }) =>
    isMobile ? theme.fonts.t4Regular : theme.fonts.t5Regular};
  white-space: nowrap;
`;

const TitleRow = styled.div`
  min-width: 0;

  display: flex;
  gap: 8px;
  align-items: center;
`;

// PC는 한 줄 목록이라 긴 제목을 말줄임한다
const Title = styled.h2<{ isMobile: boolean }>`
  overflow: ${({ isMobile }) => (isMobile ? 'visible' : 'hidden')};

  font: ${({ theme, isMobile }) =>
    isMobile ? theme.fonts.t6Bold : theme.fonts.t6Regular};
  white-space: ${({ isMobile }) => (isMobile ? 'normal' : 'nowrap')};

  text-overflow: ellipsis;
  word-break: keep-all;
`;

const NewBadge = styled.span`
  width: 16px;
  height: 16px;
  border-radius: 50%;

  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.primaryBomBom};
  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme }) => theme.fonts.t1Bold};
`;
