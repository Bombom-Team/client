import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import ImageWithFallback from '@/components/ImageWithFallback/ImageWithFallback';
import maintenanceBom from '#/assets/avif/maintenance-bom.avif';

const MaintenanceCard = () => {
  const { t } = useTranslation();
  const device = useDevice();
  const isMobile = device === 'mobile';

  return (
    <Container isMobile={isMobile}>
      <MaintenanceImage
        src={maintenanceBom}
        alt={t('system.maintenance.imageAlt')}
        isMobile={isMobile}
      />

      <Title isMobile={isMobile}>{t('system.maintenance.title')}</Title>

      <DescriptionWrapper>
        <Description>{t('system.maintenance.description')}</Description>
        <Description>{t('system.maintenance.descriptionDetail')}</Description>
      </DescriptionWrapper>

      <ContactWrapper>
        <Contact isMobile={isMobile} href="mailto:attractionmanager@gmail.com">
          {t('system.maintenance.contact')}
        </Contact>
        <ContactDescription>
          {t('system.maintenance.contactHint')}
          <br />
          {t('system.maintenance.contactHintDetail')}
        </ContactDescription>
      </ContactWrapper>
    </Container>
  );
};

export default MaintenanceCard;

const Container = styled.section<{ isMobile: boolean }>`
  width: 100%;
  height: 100dvh;

  display: flex;
  gap: ${({ isMobile }) => (isMobile ? '12px' : '16px')};
  flex-direction: column;
  align-items: center;
  justify-content: center;
`;

const MaintenanceImage = styled(ImageWithFallback, {
  shouldForwardProp: (prop) => prop !== 'isMobile',
})<{ isMobile: boolean }>`
  width: ${({ isMobile }) => (isMobile ? '240px' : '280px')};
  height: ${({ isMobile }) => (isMobile ? '240px' : '280px')};
`;

const Title = styled.h1<{ isMobile: boolean }>`
  color: ${({ theme }) => theme.colors.primaryBomBom};
  font: ${({ isMobile, theme }) =>
    isMobile ? theme.fonts.t11Bold : theme.fonts.t13Bold};
`;

const DescriptionWrapper = styled.div`
  display: flex;
  gap: 4px;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t6Regular};
`;

const Description = styled.p``;

const ContactWrapper = styled.div`
  margin-top: 12px;
  padding: 24px;
  border-radius: 20px;
  box-shadow: 0 8px 24px rgb(0 0 0 / 12%);

  display: flex;
  gap: 12px;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  background: ${({ theme }) => theme.colors.white};
  text-align: center;
`;

const Contact = styled.a<{ isMobile: boolean }>`
  padding: 8px 16px;
  border-radius: 12px;

  color: ${({ theme }) => theme.colors.primaryBomBom};
  font: ${({ isMobile, theme }) =>
    isMobile ? theme.fonts.t5Regular : theme.fonts.t6Bold};

  text-decoration: none;

  transition: all 0.2s ease;

  &:hover {
    background: ${({ theme }) => theme.colors.primaryBomBom};
    color: ${({ theme }) => theme.colors.white};
  }
`;

const ContactDescription = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;
