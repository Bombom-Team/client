import { Button, Modal, useModal, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
/* eslint-disable import/named */
import { captureMessage } from '@sentry/react';
/* eslint-enable import/named */
import { Link } from '@tanstack/react-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { finishLogin } from '@/libs/posthog/login';

type OAuthLoginFailureReason =
  | 'server_error'
  | 'temporarily_unavailable'
  | 'unknown_oauth_error';

export const getOAuthLoginFailureReason = (
  error: string,
): OAuthLoginFailureReason | null => {
  if (error === 'access_denied') return null;
  if (error === 'server_error' || error === 'temporarily_unavailable') {
    return error;
  }

  return 'unknown_oauth_error';
};

const LoginFailureModal = () => {
  const { t } = useTranslation();
  const device = useDevice();
  const isMobile = device !== 'pc';
  const { modalRef, openModal, closeModal, isOpen } = useModal();

  useEffect(() => {
    const url = new URL(window.location.href);
    const error = url.searchParams.get('error');
    if (error === null) return;
    finishLogin(error === 'access_denied' ? 'cancelled' : 'failure');

    // 처리한 실패 상태만 제거하고, 로그인 후 돌아갈 경로는 보존한다.
    url.searchParams.delete('error');
    window.history.replaceState(
      window.history.state,
      '',
      `${url.pathname}${url.search}${url.hash}`,
    );

    const reason = getOAuthLoginFailureReason(error);
    if (!reason) return;

    captureMessage('Web OAuth login failed', {
      level: 'warning',
      tags: {
        flow: 'auth_login',
        stage: 'oauth_redirect',
        reason,
      },
    });

    openModal();
  }, [openModal]);

  return (
    <Modal
      trackingName="login_failure"
      modalRef={modalRef}
      closeModal={closeModal}
      isOpen={isOpen}
      showCloseButton={false}
    >
      <Container isMobile={isMobile}>
        <Title>{t('login.failure.title')}</Title>
        <Description>{t('login.failure.description')}</Description>
        <ButtonGroup>
          <SupportLink to="/support/inquiry">
            {t('login.failure.contact')}
          </SupportLink>
          <ConfirmButton onClick={closeModal}>
            {t('login.failure.confirm')}
          </ConfirmButton>
        </ButtonGroup>
      </Container>
    </Modal>
  );
};

export default LoginFailureModal;

const Container = styled.div<{ isMobile: boolean }>`
  width: ${({ isMobile }) => (isMobile ? '240px' : '320px')};

  display: flex;
  gap: 16px;
  flex-direction: column;

  text-align: center;

  overflow-wrap: break-word;
  word-break: keep-all;
`;

const Title = styled.h2`
  margin: 0;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t10Bold};
`;

const Description = styled.p`
  margin: 0;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 12px;
`;

const SupportLink = styled(Link)`
  min-height: 44px;
  padding: 8px 16px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 16px;

  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};

  text-decoration: none;
`;

const ConfirmButton = styled(Button)`
  min-height: 44px;

  flex: 1;

  font: ${({ theme }) => theme.fonts.t5Regular};
`;
