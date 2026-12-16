import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { Device } from '@bombom/shared/ui-web';

const LandingGetStartedCTA = () => {
  const { t } = useTranslation();
  const device = useDevice();

  return (
    <Container>
      <ContentWrapper device={device}>
        <Title device={device}>{t('landing.cta.title')}</Title>
        <Description>{t('landing.cta.description')}</Description>
        <GetStartedLink
          onClick={() => {
            trackPostHogEvent('landing_cta_clicked', { section: 'hero' });
          }}
          to="/"
          device={device}
        >
          {t('landing.cta.start')}
        </GetStartedLink>
      </ContentWrapper>
    </Container>
  );
};

export default LandingGetStartedCTA;

const Container = styled.section`
  width: 100%;

  display: flex;
  justify-content: center;
`;

const ContentWrapper = styled.div<{ device: Device }>`
  width: 100%;
  max-width: ${({ device }) => (device === 'mobile' ? '400px' : '840px')};
  padding: ${({ device }) => (device === 'mobile' ? '36px 20px' : '60px 72px')};
  border: 1px solid rgb(255 255 255 / 30%);
  border-radius: 24px;
  box-shadow: 0 8px 32px rgb(0 0 0 / 8%);

  display: flex;
  gap: ${({ device }) => (device === 'mobile' ? '20px' : '28px')};
  flex-direction: column;
  align-items: center;

  background: rgb(255 255 255 / 40%);
  text-align: center;

  backdrop-filter: blur(20px);
`;

const Title = styled.h2<{ device: Device }>`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ device, theme }) =>
    device === 'mobile' ? theme.fonts.t11Bold : theme.fonts.t13Bold};
`;

const Description = styled.p`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t7Regular};
`;

const GetStartedLink = styled(Link)<{ device: Device }>`
  padding: ${({ device }) => (device === 'mobile' ? '12px 28px' : '18px 32px')};
  border: none;
  border-radius: 8px;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.primaryBomBom};
  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme }) => theme.fonts.t7Bold};

  cursor: pointer;
  transition: background-color 0.3s ease;

  &:hover {
    background-color: ${({ theme }) => theme.colors.primaryDark};
  }
`;
