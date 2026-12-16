import {
  Button,
  Modal,
  sendMessageToRN,
  isIOS,
  isWebView,
} from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { navigateToOAuthLogin } from '@/utils/auth';
import { isInAppBrowser } from '@/utils/inAppBrowser';
import { withLiteracyVisitorId } from '@/utils/literacyVisitorId';
import { savePostSignupRedirect } from '@/utils/postSignupRedirect';
import type { Ref } from 'react';
import AppleIcon from '#/assets/svg/apple.svg';
import GoogleIcon from '#/assets/svg/google.svg';

interface LoginSheetProps {
  modalRef: Ref<HTMLDivElement | null>;
  isOpen: boolean;
  closeModal: () => void;
  title: string;
  redirectPath: string;
}

// 회원 여부는 기존 OAuth 로그인 흐름이 판단한다. 처음 온 사람도 같은 버튼으로 가입된다.
const LoginSheet = ({
  modalRef,
  isOpen,
  closeModal,
  title,
  redirectPath,
}: LoginSheetProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    // 처음 가입하는 사람은 /signup을 거치므로, 가입 후에도 돌아올 수 있게 남겨 둔다.
    savePostSignupRedirect(redirectPath);
    if (isWebView()) {
      // 앱은 로그인에 성공하면 현재 URL을 새로고침한다. 돌아올 화면으로 먼저 이동해 둔다.
      closeModal();
      await navigate({ href: redirectPath });
      sendMessageToRN({ type: 'SHOW_LOGIN_SCREEN' });
      return;
    }
    if (isInAppBrowser()) {
      navigate({
        to: '/login-guide',
        search: withLiteracyVisitorId({ redirect: redirectPath }),
      });
      return;
    }
    navigateToOAuthLogin({ provider: 'google', redirectPath });
  };

  const handleAppleLogin = () => {
    savePostSignupRedirect(redirectPath);
    navigateToOAuthLogin({ provider: 'apple', redirectPath });
  };

  const handleSignupClick = () => {
    savePostSignupRedirect(redirectPath);
    navigate({ to: '/login', search: { redirect: redirectPath } });
  };

  return (
    <Modal
      trackingName="login"
      modalRef={modalRef}
      isOpen={isOpen}
      closeModal={closeModal}
      position="bottom"
      showCloseButton={false}
    >
      <Container>
        <HeadWrapper>
          <Title>{title}</Title>
          <Description>{t('newsletterRequest.login.description')}</Description>
        </HeadWrapper>
        <ButtonWrapper>
          <LoginButton variant="outlined" onClick={handleGoogleLogin}>
            <GoogleIcon width={24} height={24} fill="black" />
            {t('newsletterRequest.login.google')}
          </LoginButton>
          {(!isWebView() || isIOS()) && (
            <LoginButton variant="outlined" onClick={handleAppleLogin}>
              <AppleIcon width={24} height={24} fill="black" />
              {t('newsletterRequest.login.apple')}
            </LoginButton>
          )}
        </ButtonWrapper>
        <Terms>{t('newsletterRequest.login.terms')}</Terms>
        <SignupBox>
          {t('newsletterRequest.login.notMember')}
          <SignupButton type="button" onClick={handleSignupClick}>
            {t('newsletterRequest.login.signup')}
          </SignupButton>
        </SignupBox>
      </Container>
    </Modal>
  );
};

export default LoginSheet;

const Container = styled.div`
  width: 100%;
  padding: 8px 4px 4px;

  display: flex;
  gap: 20px;
  flex-direction: column;
`;

const HeadWrapper = styled.div`
  display: flex;
  gap: 8px;
  flex-direction: column;
`;

const Title = styled.h2`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t8Bold};
`;

const Description = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const ButtonWrapper = styled.div`
  display: flex;
  gap: 8px;
  flex-direction: column;
`;

const LoginButton = styled(Button)`
  width: 100%;
  height: 52px;

  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: center;

  font: ${({ theme }) => theme.fonts.t6Bold};
`;

const Terms = styled.p`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};
  text-align: center;
`;

const SignupBox = styled.p`
  display: flex;
  gap: 4px;
  align-items: center;
  justify-content: center;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t4Regular};
`;

const SignupButton = styled.button`
  padding: 4px;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t4Bold};

  text-decoration: underline;
`;
