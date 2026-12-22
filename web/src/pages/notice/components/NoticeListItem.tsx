import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import NoticeCategoryLabel from './NoticeCategoryLabel';
import { getNoticePreview } from '../utils/getNoticePreview';
import { formatNoticeDate, isNewNotice } from '../utils/noticeDate';
import { useLocale } from '@/libs/i18n/useLocale';
import type { NoticeResponse } from '@/apis/notice/notice.api';

interface NoticeListItemProps {
  notice: NoticeResponse;
  isPinned?: boolean;
}

const NoticeListItem = ({ notice, isPinned = false }: NoticeListItemProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  const device = useDevice();
  const isMobile = device !== 'pc';
  const date = formatNoticeDate(notice.createdAt, locale);
  const preview = getNoticePreview(notice.content);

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

        <TextWrapper>
          <TitleRow>
            <Title isMobile={isMobile}>{notice.title}</Title>
            {isNewNotice(notice.createdAt) && (
              <NewDot role="img" aria-label={t('notice.newNotice')} />
            )}
          </TitleRow>
          {preview && <Preview isMobile={isMobile}>{preview}</Preview>}
        </TextWrapper>

        {!isMobile && <MetaText isMobile={isMobile}>{date}</MetaText>}
      </ItemLink>
    </Container>
  );
};

export default NoticeListItem;

const Container = styled.li<{ isPinned: boolean }>`
  border-bottom: 1px solid
    ${({ theme, isPinned }) =>
      isPinned ? 'transparent' : theme.colors.dividers};
  border-radius: ${({ isPinned }) => (isPinned ? '12px' : '0')};

  background-color: ${({ theme, isPinned }) =>
    isPinned ? theme.colors.backgroundHover : 'transparent'};
`;

const ItemLink = styled(Link, {
  shouldForwardProp: (prop) => prop !== 'isMobile',
})<{ isMobile: boolean }>`
  padding: ${({ isMobile }) => (isMobile ? '20px 16px' : '24px')};

  display: grid;
  gap: ${({ isMobile }) => (isMobile ? '6px' : '16px')};
  align-items: baseline;

  color: ${({ theme }) => theme.colors.textPrimary};

  grid-template-columns: ${({ isMobile }) =>
    isMobile ? 'minmax(0, 1fr)' : '72px minmax(0, 1fr) auto'};
`;

const MetaRow = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

// 모바일은 같은 줄의 카테고리 라벨(t4Bold)과 크기를 맞춘다
const MetaText = styled.span<{ isMobile: boolean }>`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme, isMobile }) =>
    isMobile ? theme.fonts.t4Regular : theme.fonts.t5Regular};
  white-space: nowrap;
`;

const TextWrapper = styled.div`
  min-width: 0;

  display: flex;
  gap: 6px;
  flex-direction: column;
`;

const TitleRow = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const Title = styled.h2<{ isMobile: boolean }>`
  font: ${({ theme, isMobile }) =>
    isMobile ? theme.fonts.t6Bold : theme.fonts.t7Bold};
  word-break: keep-all;
`;

const NewDot = styled.span`
  width: 6px;
  height: 6px;
  border-radius: 50%;

  flex-shrink: 0;

  background-color: ${({ theme }) => theme.colors.primaryBomBom};
`;

const Preview = styled.p<{ isMobile: boolean }>`
  overflow: hidden;

  display: -webkit-box;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme, isMobile }) =>
    isMobile ? theme.fonts.t5Regular : theme.fonts.t6Regular};

  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
`;
