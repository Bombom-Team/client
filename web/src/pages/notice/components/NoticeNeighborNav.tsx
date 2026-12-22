import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { formatNoticeDate } from '../utils/noticeDate';
import { useLocale } from '@/libs/i18n/useLocale';
import type { NoticeResponse } from '@/apis/notice/notice.api';

interface NoticeNeighborNavProps {
  newerNotice?: NoticeResponse;
  olderNotice?: NoticeResponse;
}

const NoticeNeighborNav = ({
  newerNotice,
  olderNotice,
}: NoticeNeighborNavProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  const device = useDevice();
  const isMobile = device !== 'pc';

  if (!newerNotice && !olderNotice) return null;

  const neighbors = [
    { label: t('notice.next'), notice: newerNotice },
    { label: t('notice.prev'), notice: olderNotice },
  ];

  return (
    <Container aria-label={t('notice.neighbors')}>
      {neighbors.map(
        ({ label, notice }) =>
          notice && (
            <NeighborLink
              key={label}
              to={`/notice/${notice.noticeId}`}
              isMobile={isMobile}
            >
              <Label>{label}</Label>
              <Title>{notice.title}</Title>
              {!isMobile && (
                <Label>{formatNoticeDate(notice.createdAt, locale)}</Label>
              )}
            </NeighborLink>
          ),
      )}
    </Container>
  );
};

export default NoticeNeighborNav;

const Container = styled.nav`
  width: 100%;
  border-top: 1px solid ${({ theme }) => theme.colors.textPrimary};
`;

const NeighborLink = styled(Link, {
  shouldForwardProp: (prop) => prop !== 'isMobile',
})<{ isMobile: boolean }>`
  min-height: 64px;
  padding: ${({ isMobile }) => (isMobile ? '12px 0' : '0')};
  border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};

  display: grid;
  gap: ${({ isMobile }) => (isMobile ? '4px' : '16px')};
  align-items: center;

  color: ${({ theme }) => theme.colors.textPrimary};

  grid-template-columns: ${({ isMobile }) =>
    isMobile ? 'minmax(0, 1fr)' : '64px minmax(0, 1fr) auto'};
`;

const Label = styled.span`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t5Regular};
  white-space: nowrap;
`;

const Title = styled.span`
  overflow: hidden;

  font: ${({ theme }) => theme.fonts.t6Regular};
  white-space: nowrap;

  text-overflow: ellipsis;
`;
