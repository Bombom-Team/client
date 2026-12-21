import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { createFileRoute } from '@tanstack/react-router';
import { t } from 'i18next';
import { useEffect } from 'react';
import LandingAppDownload from '@/pages/landing/components/LandingAppDownload';
import LandingFeatures from '@/pages/landing/components/LandingFeatures';
import LandingGetStartedCTA from '@/pages/landing/components/LandingGetStartedCTA';
import LandingHeader from '@/pages/landing/components/LandingHeader';
import LandingHero from '@/pages/landing/components/LandingHero';
import LandingPopularNewsletters from '@/pages/landing/components/LandingPopularNewsletters';
import PainPoint from '@/pages/landing/components/PainPoint';
import { landingVisitedStorage } from '@/pages/landing/constants/localStorage';
import type { Device } from '@bombom/shared/ui-web';

export const Route = createFileRoute('/landing')({
  head: () => ({
    meta: [
      {
        name: 'robots',
        content: 'index, follow',
      },
      {
        title: t('meta.title.home'),
      },
      { property: 'og:url', content: 'https://www.bombom.news/landing' },
    ],
    links: [{ rel: 'canonical', href: 'https://www.bombom.news/landing' }],
  }),
  component: LandingPage,
});

function LandingPage() {
  const device = useDevice();

  useEffect(() => {
    landingVisitedStorage.set(true);
  }, []);

  return (
    <Container device={device}>
      <LandingHeader />
      <LandingHero />
      <PainPoint />
      <LandingAppDownload />
      <LandingFeatures />
      <LandingPopularNewsletters />
      <LandingGetStartedCTA />
    </Container>
  );
}

const Container = styled.main<{ device: Device }>`
  width: 100%;
  min-height: 100dvh;
  padding: ${({ device }) =>
    device === 'mobile' ? '0 20px 80px 20px' : '0 60px 240px 60px'};

  display: flex;
  gap: ${({ device }) => (device === 'mobile' ? '80px' : '120px')};
  flex-direction: column;
  align-items: center;
  justify-content: center;

  background: linear-gradient(
    180deg,
    #f9f8f8 0%,
    #f9f8f8 34%,
    rgb(212 79 19 / 25%) 80%,
    #f9f8f8 100%
  );

  word-break: keep-all;
`;
