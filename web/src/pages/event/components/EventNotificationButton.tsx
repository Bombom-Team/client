import {
  useModal,
  useDevice,
  sendMessageToRN,
  isWebView,
} from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import useEventNotification from '../hooks/useEventNotification';
import { formatEventDateTime } from '../utils/date';
import { useAuth } from '@/contexts/AuthContext';
import { trackEvent } from '@/libs/googleAnalytics/gaEvents';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import QRCodeModal from '@/pages/recommend/components/QRCodeModal/QRCodeModal';
import { downloadApp } from '@/utils/downloadApp';
import type { Device } from '@bombom/shared/ui-web';

const EventNotificationButton = () => {
  const { t } = useTranslation();
  const { modalRef, closeModal, isOpen, openModal } = useModal();
  const { isLoggedIn } = useAuth();
  const device = useDevice();

  const {
    notificationEnabled,
    isNotificationUpdating,
    enableEventNotification,
  } = useEventNotification();

  const isAppEnvironment = isWebView();

  const enableNotificationInApp = () => {
    if (!isLoggedIn) {
      sendMessageToRN({
        type: 'SHOW_LOGIN_SCREEN',
      });
    } else {
      enableEventNotification();
    }
  };

  const enableNotificationInWeb = () => {
    if (device === 'pc') {
      openModal();
    } else {
      downloadApp();
    }
  };

  const handleNotificationButtonClick = () => {
    trackPostHogEvent('event_notification_clicked', {});
    if (isAppEnvironment) {
      enableNotificationInApp();
    } else {
      enableNotificationInWeb();
    }

    trackEvent({
      category: 'Event',
      action: '이벤트 알림 받기 버튼 클릭',
      label: `${formatEventDateTime(new Date())} ${isAppEnvironment ? 'App' : 'Web'}`,
    });
  };

  const getButtonText = () => {
    if (isNotificationUpdating) return t('event.notification.loading');
    if (notificationEnabled) return t('event.notification.enabled');
    if (!isAppEnvironment) return t('event.notification.installApp');

    return isLoggedIn
      ? t('event.notification.subscribe')
      : t('event.notification.loginAndSubscribe');
  };

  return (
    <>
      <Container
        type="button"
        device={device}
        onClick={handleNotificationButtonClick}
        disabled={!!notificationEnabled}
      >
        {getButtonText()}
      </Container>

      <QRCodeModal
        modalRef={modalRef}
        isOpen={isOpen}
        onClose={closeModal}
        storeType="all"
      />
    </>
  );
};

export default EventNotificationButton;

const Container = styled.button<{
  device: Device;
}>`
  padding: ${({ device }) => (device === 'mobile' ? '8px 16px' : '12px 20px')};
  border: 4px solid ${({ theme }) => theme.colors.black};
  border-radius: 24px;
  box-shadow: 4px 4px 0 0 ${({ theme }) => theme.colors.black};

  background-color: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t7SemiBold};

  &:disabled {
    background-color: ${({ theme }) => theme.colors.white};
    cursor: not-allowed;
  }

  &:hover:not(:disabled) {
    box-shadow: 6px 6px 0 0 ${({ theme }) => theme.colors.black};
    transform: translateY(-2px);
  }
`;
