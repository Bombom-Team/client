import {
  Button,
  useDevice,
  sendMessageToRN,
  isWebView,
} from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import LockIcon from '#/assets/svg/lock.svg';

const RequireLoginCard = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const device = useDevice();
  const isMobile = device === 'mobile';
  useTrackedView('screen_state_viewed', { state: 'blocked', step: 'login' });

  const handleLoginClick = () => {
    trackPostHogEvent('navigation_clicked', {
      step: 'login',
      location: 'empty',
    });
    if (isWebView())
      sendMessageToRN({
        type: 'SHOW_LOGIN_SCREEN',
      });
    else navigate({ to: '/login' });
  };

  return (
    <Container isMobile={isMobile}>
      <StyledLockIcon />
      <Title>{t('components.requireLogin.title')}</Title>
      <DescriptionWrapper>
        <Lead>{t('components.requireLogin.lead')}</Lead>
        <Support>{t('components.requireLogin.support')}</Support>
      </DescriptionWrapper>
      <GoToLoginButton onClick={handleLoginClick}>
        {t('components.requireLogin.start')}
      </GoToLoginButton>
    </Container>
  );
};

export default RequireLoginCard;

const Container = styled.section<{ isMobile: boolean }>`
  width: ${({ isMobile }) => (isMobile ? '100%' : '380px')};
  height: 500px;
  margin: auto 0;
  padding: ${({ isMobile }) => (isMobile ? '16px' : '28px')};

  display: flex;
  gap: 24px;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.white};

  ${({ isMobile }) =>
    !isMobile &&
    `
    border-radius: 20px;
    box-shadow: 0 25px 50px -12px rgb(0 0 0 / 25%);
  
  `}
`;

const StyledLockIcon = styled(LockIcon)`
  width: 52px;
  height: 52px;

  color: ${({ theme }) => theme.colors.primaryBomBom};
`;

const Title = styled.h1`
  font: ${({ theme }) => theme.fonts.t11Bold};
`;

const DescriptionWrapper = styled.div`
  display: flex;
  gap: 4px;
  flex-direction: column;
`;

const Lead = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t6Regular};
  text-align: center;
`;

const Support = styled.p`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t5Regular};
  text-align: center;
`;

const GoToLoginButton = styled(Button)`
  width: 100%;
  max-width: 380px;

  font: ${({ theme }) => theme.fonts.t7Bold};
`;
