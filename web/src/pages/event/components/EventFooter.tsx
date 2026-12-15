import { theme } from '@bombom/shared';
import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import type { Device } from '@bombom/shared/ui-web';
import InfoIcon from '#/assets/svg/info-circle.svg';

const NOTICES = [
  'target',
  'socialLogin',
  'instant',
  'oncePerRound',
  'fraud',
  'fallback',
  'shareDraw',
] as const;

function EventFooter() {
  const { t } = useTranslation();
  const device = useDevice();

  return (
    <Container>
      <FooterWrapper device={device}>
        <FooterHeader>
          <InfoIcon width={16} height={16} color={theme.colors.white} />
          <Title>{t('event.footer.title')}</Title>
        </FooterHeader>

        <NoticeList>
          {NOTICES.map((notice) => (
            <NoticeListItem key={notice}>
              {t(`event.footer.notices.${notice}`)}
            </NoticeListItem>
          ))}
        </NoticeList>
      </FooterWrapper>
    </Container>
  );
}

export default EventFooter;

const Container = styled.footer`
  width: 100%;

  display: flex;
  flex-direction: column;
  align-items: center;

  background-color: ${({ theme }) => theme.colors.icons};
`;

const FooterWrapper = styled.div<{ device: Device }>`
  width: 100%;
  max-width: 1280px;
  padding: ${({ device }) => (device === 'mobile' ? '24px 12px' : '48px 24px')};

  display: flex;
  gap: 16px;
  flex-direction: column;
  align-items: flex-start;
`;

const FooterHeader = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const Title = styled.p`
  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme }) => theme.fonts.t6Bold};
`;

const NoticeList = styled.ul`
  display: flex;
  gap: 12px;
  flex-direction: column;
  justify-content: center;
`;

const NoticeListItem = styled.li`
  position: relative;
  padding-left: 18px;

  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme }) => theme.fonts.t3Regular};
  line-height: 1.2;

  &::before {
    position: absolute;
    left: 6px;

    content: '•';
  }
`;
