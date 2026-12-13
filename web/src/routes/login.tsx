import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { createFileRoute } from '@tanstack/react-router';
import { t } from 'i18next';
import LoginCard from '../pages/login/components/LoginCard';
import LoginFailureModal from '../pages/login/components/LoginFailureModal';
import { getResponsiveValue } from '@/utils/responsive';
import type { Device } from '@bombom/shared/ui-web';

export const Route = createFileRoute('/login')({
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => ({
    redirect: typeof search.redirect === 'string' ? search.redirect : undefined,
  }),
  head: () => ({
    meta: [
      {
        name: 'robots',
        content: 'noindex, follow',
      },
      {
        title: t('meta.title.login'),
      },
    ],
  }),
  component: Login,
});

function Login() {
  const device = useDevice();

  return (
    <Container device={device}>
      <ContentWrapper device={device}>
        <LoginCard />
        <LoginFailureModal />
      </ContentWrapper>
    </Container>
  );
}

const Container = styled.main<{ device: Device }>`
  min-height: 100vh;
  padding: ${({ device }) => getResponsiveValue(device, 16, 24, 32)};

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.white};
`;

const ContentWrapper = styled.div<{ device: Device }>`
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: ${({ device }) => getResponsiveValue(device, 400, 520, 600)};

  display: flex;
  gap: ${({ device }) => getResponsiveValue(device, 20, 28, 32)};
  flex-direction: column;
  align-items: center;
  justify-content: center;
`;
