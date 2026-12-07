import { theme } from '@bombom/shared/theme';
import { Button, useDevice, isIOS, isWebView } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useNavigate } from '@tanstack/react-router';
import { Trans, useTranslation } from 'react-i18next';
import { getRedirectPathFromSearch, navigateToOAuthLogin } from '@/utils/auth';
import { isInAppBrowser } from '@/utils/inAppBrowser';
import { withLiteracyVisitorId } from '@/utils/literacyVisitorId';
import logo from '#/assets/avif/logo.avif';
import AppleIcon from '#/assets/svg/apple.svg';
import GoogleIcon from '#/assets/svg/google.svg';

const LoginCard = () => {
  const { t } = useTranslation();
  const device = useDevice();
  const navigate = useNavigate();
  const isMobile = device === 'mobile';
  const redirectPath = getRedirectPathFromSearch(window.location.search);

  const handleGoogleLogin = () => {
    // 인앱브라우저에서는 구글 OAuth가 차단되므로 안내 화면으로 이동시킨다.
    if (isInAppBrowser()) {
      navigate({
        to: '/login-guide',
        search: withLiteracyVisitorId({ redirect: redirectPath }),
      });
      return;
    }
    navigateToOAuthLogin({ provider: 'google', redirectPath });
  };

  return (
    <Container isMobile={isMobile}>
      <GreetingWrapper>
        <LogoImage src={logo} alt={t('login.logoAlt')} />
        <GreetingTitle>{t('login.greetingTitle')}</GreetingTitle>
        <GreetingMessage>{t('login.greetingMessage')}</GreetingMessage>
      </GreetingWrapper>
      <Divider />
      <LoginButton onClick={handleGoogleLogin} variant="outlined">
        <GoogleIcon width={24} height={24} fill="black" />
        {t('login.continueWithGoogle')}
      </LoginButton>
      {(!isWebView() || isIOS()) && (
        <LoginButton
          onClick={() => {
            navigateToOAuthLogin({ provider: 'apple', redirectPath });
          }}
          variant="outlined"
        >
          <AppleIcon width={24} height={24} fill="black" />
          {t('login.continueWithApple')}
        </LoginButton>
      )}
      <Terms>
        <Trans
          i18nKey="login.terms"
          components={{ highlight: <Highlight /> }}
        />
      </Terms>
    </Container>
  );
};

export default LoginCard;

const Container = styled.section<{ isMobile: boolean }>`
  width: 100%;
  max-width: ${({ isMobile }) => (isMobile ? '420px' : '460px')};
  padding: ${({ isMobile }) => (isMobile ? '28px' : '48px 40px')};

  display: flex;
  gap: 16px;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  ${({ isMobile }) =>
    !isMobile &&
    `
    border-radius: 20px;
    background-color: ${theme.colors.white};
  
  `}
`;

const GreetingWrapper = styled.div`
  display: flex;
  gap: 16px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
`;

const LogoImage = styled.img`
  width: 56px;
  height: 56px;
  border-radius: 16px;
`;

const GreetingTitle = styled.h2`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t11Bold};
  text-align: center;
`;

const GreetingMessage = styled.p`
  width: 100%;
  max-width: 380px;
  margin: 0;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t7Regular};
  text-align: center;
  white-space: normal;

  text-wrap: balance;

  word-break: keep-all;
`;

const Divider = styled.div`
  width: 100%;
  height: 2px;
  margin: 16px 0;

  background: linear-gradient(
    90deg,
    rgb(237 237 237 / 0%) 0%,
    ${({ theme }) => theme.colors.dividers} 50%,
    rgb(237 237 237 / 0%) 100%
  );
`;

const LoginButton = styled(Button)`
  width: 100%;
  padding: 12px;
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 5%);

  font: ${({ theme }) => theme.fonts.t6Regular};
`;

const Terms = styled.p`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};
  text-align: center;
`;

const Highlight = styled.span`
  color: ${({ theme }) => theme.colors.primaryBomBom};
`;
