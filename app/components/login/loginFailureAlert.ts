import { Alert, type AlertButton } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import type { WebViewLoginFailureReason } from '@bombom/shared/webview';
import {
  getMessages,
  type LoginFailureGuideKey,
} from '@/libs/i18n/messages';
import type { NativeLoginFailure } from '@/utils/auth';

type LoginFailureReason =
  | NativeLoginFailure['reason']
  | 'webview_dispatch_failed'
  | WebViewLoginFailureReason;

type LoginFailureAction = 'retry' | 'support' | 'confirm';

const SUPPORT_URL = 'https://bombom.news/support/inquiry';
const SUPPORT_EMAIL = 'attractionmanager@gmail.com';

// 안내 문구는 messages.ts의 loginFailure.guides에 있다
const GUIDE_ACTIONS: Record<LoginFailureGuideKey, LoginFailureAction> = {
  retry: 'retry',
  credential: 'support',
  playServices: 'confirm',
  appleUnavailable: 'confirm',
  webviewDispatch: 'support',
  network: 'retry',
  reauthentication: 'retry',
  serverUnavailable: 'confirm',
  tooManyRequests: 'confirm',
};

const LOGIN_FAILURE_GUIDES: Record<LoginFailureReason, LoginFailureGuideKey> = {
  provider_configuration: 'credential',
  play_services_unavailable: 'playServices',
  provider_unavailable: 'appleUnavailable',
  provider_request_failed: 'retry',
  missing_identity_token: 'credential',
  missing_provider_credential: 'credential',
  webview_dispatch_failed: 'webviewDispatch',
  network_error: 'network',
  credential_validation_failed: 'credential',
  token_exchange_rejected: 'credential',
  reauthentication_required: 'reauthentication',
  server_unavailable: 'serverUnavailable',
  too_many_requests: 'tooManyRequests',
  token_exchange_failed: 'retry',
};

const openLoginSupport = async () => {
  try {
    await WebBrowser.openBrowserAsync(SUPPORT_URL);
  } catch {
    const { loginFailure } = getMessages();
    Alert.alert(
      loginFailure.supportUnavailableTitle,
      loginFailure.supportUnavailableMessage(SUPPORT_EMAIL),
      [{ text: loginFailure.confirm }],
    );
  }
};

interface ShowLoginFailureAlertParams {
  reason: LoginFailureReason;
  onRetry?: () => void;
}

export const showLoginFailureAlert = ({
  reason,
  onRetry,
}: ShowLoginFailureAlertParams) => {
  const { loginFailure } = getMessages();
  const guideKey = LOGIN_FAILURE_GUIDES[reason] ?? 'retry';
  const guide = loginFailure.guides[guideKey];
  const action = GUIDE_ACTIONS[guideKey];
  const buttons: AlertButton[] = [
    { text: loginFailure.contact, onPress: () => void openLoginSupport() },
    { text: loginFailure.close, style: 'cancel' },
  ];

  if (action === 'retry' && onRetry) {
    buttons.push({ text: loginFailure.retryLogin, onPress: onRetry });
  } else if (action === 'confirm') {
    buttons[1] = { text: loginFailure.confirm };
  } else {
    buttons.reverse();
  }

  Alert.alert(guide.title, guide.message, buttons, { cancelable: true });
};
