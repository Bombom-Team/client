import { getDeviceInWebApp, isWebView } from '@bombom/shared/ui-web';
import { useEffect, useRef, useState } from 'react';
import { useLocalStorageState } from './useLocalStorageState';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import { downloadApp } from '@/utils/downloadApp';

const APP_INSTALL_DISMISSED_KEY = 'app-install-prompt-dismissed';
const DISMISS_DURATION = 7 * 24 * 60 * 60 * 1000; // 7일

export function useAppInstallPrompt() {
  const modalRef = useRef<HTMLDivElement>(null);
  const [dismissedUntil, setDismissedUntil] = useLocalStorageState<number>(
    APP_INSTALL_DISMISSED_KEY,
    0,
  );
  const [isShowModal, setIsShowModal] = useState(false);

  useEffect(() => {
    const device = getDeviceInWebApp();
    if (isWebView() || !device) return;
    if (dismissedUntil && Date.now() < dismissedUntil) return;

    setIsShowModal(true);
  }, [dismissedUntil]);

  useTrackedView('app_install_prompt_viewed', {}, isShowModal);
  const handleInstallClick = () => {
    trackPostHogEvent('app_install_clicked', { trigger: 'button' });
    downloadApp();
  };

  const handleLaterClick = () => {
    trackPostHogEvent('app_install_dismissed', { trigger: 'later' });
    setDismissedUntil(Date.now() + DISMISS_DURATION);
    setIsShowModal(false);
  };

  const handleCloseModal = () => {
    trackPostHogEvent('app_install_dismissed', { trigger: 'close' });
    setIsShowModal(false);
  };

  return {
    modalRef,
    isShowModal,
    handleInstallClick,
    handleLaterClick,
    handleCloseModal,
  };
}
