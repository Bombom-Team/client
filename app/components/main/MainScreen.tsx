import styled from '@emotion/native';
import { Alert, Platform, useWindowDimensions } from 'react-native';

import {
  SafeAreaView,
  useSafeAreaInsets,
  type Edge,
} from 'react-native-safe-area-context';
import WebView, { WebViewMessageEvent } from 'react-native-webview';
import type { SuppressMenuItem } from 'react-native-webview/lib/WebViewTypes';

import { useAuth } from '../../contexts/AuthContext';
import { useWebView } from '../../contexts/WebViewContext';
import useAndroidNavigationState from '../../hooks/useAndroidNavigationState';
import {
  DEVICE_LANGUAGES_KEY,
  type WebToRNMessage,
  type WebViewLoginFailure,
} from '@bombom/shared/webview';
import { LoginScreenOverlay } from '../login/LoginScreenOverlay';

import * as WebBrowser from 'expo-web-browser';
import * as SplashScreen from 'expo-splash-screen';
import { File, Paths } from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import { getLocales } from 'expo-localization';

import { ENV } from '@/constants/env';
import { isAppLocale, setAppLocale } from '@/libs/i18n/appLocale';
import { getMessages } from '@/libs/i18n/messages';
import { syncPostHogMember, trackNative } from '@/libs/posthog';
import { WEBVIEW_USER_AGENT } from '@/constants/webview';
import { goToSystemPermission, updateMemberId } from '@/utils/notification';
import useNotification from '@/hooks/useNotification';
import { useCallback, useEffect, useState } from 'react';
import { useDeviceInfo } from '@/hooks/useDeviceInfo';
import { useForceUpdate } from '@/hooks/useForceUpdate';
import ForceUpdateScreen from './ForceUpdateScreen';
import { useNotificationPermission } from '@/hooks/useNotificationPermission';
import { useOsNotificationPermissionSync } from '@/hooks/useOsNotificationPermissionSync';

const IOS_SUPPRESSED_MENU_ITEMS: SuppressMenuItem[] = [
  'cut',
  'copy',
  'paste',
  'replace',
  'bold',
  'italic',
  'underline',
  'select',
  'selectAll',
  'lookup',
  'translate',
  'share',
];

const saveImageToGallery = async (
  base64: string,
  fileName: string,
  imageKind?: 'certificate' | 'coupon',
) => {
  const { saveImage } = getMessages();
  try {
    const { status } = await MediaLibrary.requestPermissionsAsync(true, [
      'photo',
    ]);
    if (status !== 'granted') {
      Alert.alert(saveImage.permissionTitle, saveImage.permissionMessage);
      return;
    }

    const base64Data = base64.replace(/^data:image\/\w+;base64,/, '');
    const timestamp = Date.now();
    const uniqueFileName = fileName.replace('.png', `_${timestamp}.png`);
    const file = new File(Paths.cache, uniqueFileName);

    if (file.exists) {
      file.delete();
    }

    file.create();
    file.write(base64Data, { encoding: 'base64' });

    await MediaLibrary.saveToLibraryAsync(file.uri);
    if (imageKind === 'certificate') trackNative('certificate_saved');
    if (imageKind === 'coupon') trackNative('coupon_saved');
    Alert.alert(saveImage.savedTitle, saveImage.savedMessage);
  } catch (error) {
    console.error('이미지 저장 실패:', error);
    Alert.alert(saveImage.failedTitle, saveImage.failedMessage);
  }
};

// 웹은 <html>의 인라인 font-size로 OS 글자 배율을 받는다. 처음 불러올 때와 배율이 바뀔 때 같은 형식으로 넣는다.
const createFontScaleScript = (fontScale: number) =>
  `document.documentElement.style.fontSize = '${fontScale * 100}%';`;

// iOS는 웹의 하단 탭이 떠 있는 반투명 바라, 홈 인디케이터 영역을 네이티브 흰 배경으로 비우면 화면이 탭 아래에서 잘려 보인다.
// 그래서 iOS만 WebView를 화면 아래 끝까지 펼치고, 홈 인디케이터 높이는 웹이 하단 여백으로 쓰도록 CSS 변수로 넘긴다.
// 웹은 앱 안에서 이 변수를 0으로 두므로, 인라인 style로 넣어 그 규칙보다 우선하게 한다.
const IS_EDGE_TO_EDGE_BOTTOM = Platform.OS === 'ios';
const CONTAINER_EDGES: Edge[] | undefined = IS_EDGE_TO_EDGE_BOTTOM
  ? ['top', 'left', 'right']
  : undefined;

const createSafeAreaBottomScript = (bottom: number) =>
  IS_EDGE_TO_EDGE_BOTTOM
    ? `document.documentElement.style.setProperty('--safe-area-inset-bottom', '${bottom}px');`
    : '';

export const MainScreen = () => {
  const { showWebViewLogin, showLogin, hideLogin } = useAuth();
  const { webViewRef } = useWebView();
  const { fontScale } = useWindowDimensions();
  const { bottom: safeAreaBottom } = useSafeAreaInsets();
  const { sendDeviceInfoToWeb } = useDeviceInfo();
  const [webLoginFailure, setWebLoginFailure] =
    useState<WebViewLoginFailure | null>(null);
  const handleWebLoginFailureHandled = useCallback(() => {
    setWebLoginFailure(null);
  }, []);

  const { handleNavigationStateChange } = useAndroidNavigationState();
  const reloadWebView = useCallback(() => webViewRef.current?.reload(), [webViewRef]);
  const { syncOsNotificationPermission } = useOsNotificationPermissionSync();
  const forceSyncOsNotificationPermission = useCallback(() => {
    syncOsNotificationPermission({ isForced: true });
  }, [syncOsNotificationPermission]);
  const {
    onNotification,
    registerFCMToken,
    handleWebLoadStart,
    handleWebReady,
    handleWebLoadError,
  } = useNotification(reloadWebView, forceSyncOsNotificationPermission);
  const registerFCMTokenAndSyncPermission = useCallback(async () => {
    await registerFCMToken();
    await syncOsNotificationPermission({ isForced: true });
  }, [registerFCMToken, syncOsNotificationPermission]);
  const { isVersionCheckCompleted, isForceUpdateRequired, openStore } =
    useForceUpdate();
  const { sendPermissionToWeb } = useNotificationPermission({
    onPermissionGranted: registerFCMTokenAndSyncPermission,
  });

  const handleWebViewLoadEnd = () => {
    console.log('WebView 로드 완료');
    SplashScreen.hide();
  };

  useEffect(() => onNotification(), [onNotification]);

  // 앱을 켜 둔 채 OS 글자 크기를 바꾸면 이미 열린 화면에도 새 배율을 넣는다.
  // injectedJavaScript는 페이지를 불러올 때만 실행된다.
  useEffect(() => {
    webViewRef.current?.injectJavaScript(`
      ${createFontScaleScript(fontScale)}
      true;
    `);
  }, [fontScale, webViewRef]);

  // 화면 회전 등으로 홈 인디케이터 높이가 바뀌면 이미 열린 화면에도 새 값을 넣는다.
  useEffect(() => {
    if (!IS_EDGE_TO_EDGE_BOTTOM) return;

    webViewRef.current?.injectJavaScript(`
      ${createSafeAreaBottomScript(safeAreaBottom)}
      true;
    `);
  }, [safeAreaBottom, webViewRef]);

  const handleWebViewMessage = (event: WebViewMessageEvent) => {
    try {
      const message: WebToRNMessage = JSON.parse(event.nativeEvent.data);
      console.log('WebView에서 메시지 수신:', message.type);

      switch (message.type) {
        case 'SHOW_LOGIN_SCREEN':
          showLogin();
          break;

        case 'LOGIN_SUCCESS':
          console.log('웹뷰에서 로그인 성공 알림 수신');
          hideLogin();
          break;

        case 'LOGIN_FAILED':
          console.log('웹뷰에서 로그인 실패 알림 수신');
          // 실패 후에도 로그인 화면을 유지해 재시도나 다른 로그인 방법을 선택할 수 있게 한다.
          showLogin();
          setWebLoginFailure(message.payload ?? {});
          break;

        case 'OPEN_BROWSER':
          if (message.payload?.url) {
            try {
              console.log('외부 브라우저 열기:', {
                hostname: new URL(message.payload.url).hostname,
              });
            } catch {
              console.log('외부 브라우저 열기: URL 형식 확인 필요');
            }
            trackNative('external_browser_requested');
            WebBrowser.openBrowserAsync(message.payload.url, {
              // iPad에서 POPOVER는 화면 하단의 작은 창으로 열려 페이지가 보이지 않는다.
              presentationStyle:
                WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN,
              dismissButtonStyle: 'close',
            });
          }
          break;

        case 'REQUEST_DEVICE_UUID':
          console.log('디바이스 정보 요청');
          sendDeviceInfoToWeb();
          break;

        case 'SYNC_POSTHOG_MEMBER':
          if (new URL(event.nativeEvent.url).origin === new URL(ENV.webUrl).origin) {
            syncPostHogMember(message.payload.memberId);
          }
          break;

        case 'REGISTER_FCM_TOKEN':
          if (message.payload.memberId) {
            updateMemberId(message.payload.memberId);
            registerFCMTokenAndSyncPermission();
          }
          break;

        case 'CHECK_NOTIFICATION_PERMISSION':
          sendPermissionToWeb();
          break;

        case 'WEB_READY':
          handleWebReady();
          break;

        case 'SHOW_NOTIFICATION_PERMISSION_SETTING':
          goToSystemPermission();
          break;

        case 'LOCALE_CHANGED':
          if (isAppLocale(message.payload.locale)) {
            setAppLocale(message.payload.locale);
          }
          break;

        case 'SAVE_IMAGE':
          saveImageToGallery(
            message.payload.imageFileBase64,
            message.payload.fileName,
            message.payload.imageKind,
          );
          break;

        default:
          console.log('알수 없는 메시지 수신');
          break;
      }
    } catch {
      console.error('WebView 메시지 파싱 실패');
    }
  };

  if (!isVersionCheckCompleted) {
    return null;
  }

  if (isForceUpdateRequired) {
    return <ForceUpdateScreen onPressUpdate={openStore} />;
  }

  return (
    <Container edges={CONTAINER_EDGES}>
      <WebViewContainer>
        <StyledWebView
          ref={webViewRef}
          source={{ uri: ENV.webUrl }}
          applicationNameForUserAgent={WEBVIEW_USER_AGENT}
          suppressMenuItems={
            Platform.OS === 'ios' ? IOS_SUPPRESSED_MENU_ITEMS : undefined
          }
          scalesPageToFit={false}
          // New Architecture의 react-native-webview 13.x는 값을 지정하지 않으면 iOS 감속률이 0이 되어 관성 스크롤이 사라진다.
          // Android는 문자열 값을 변환하지 못해 오류가 나므로 iOS에만 전달한다.
          decelerationRate={Platform.OS === 'ios' ? 'normal' : undefined}
          automaticallyAdjustsScrollIndicatorInsets={false}
          // 기기 선호 언어를 웹에 넘긴다. iOS WebView의 navigator.languages는 기기 언어와 다를 수 있다.
          // iOS는 문서 시작 시점에 실행되지만 Android는 웹 JS보다 늦을 수 있고, 그때 웹은 navigator.languages를 쓴다.
          injectedJavaScriptBeforeContentLoaded={`
            window.${DEVICE_LANGUAGES_KEY} = ${JSON.stringify(
              getLocales().map(({ languageTag }) => languageTag),
            )};
            ${createSafeAreaBottomScript(safeAreaBottom)}
            true;
          `}
          injectedJavaScript={`
            const rootElement = document.documentElement;
            rootElement.classList.add('webview');

            ${createFontScaleScript(fontScale)}
            ${createSafeAreaBottomScript(safeAreaBottom)}

            const meta = document.querySelector('meta[name=viewport]');
            if (meta) {
              meta.setAttribute(
                'content',
                'width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no'
              );
            } else {
              const metaTag = document.createElement('meta');
              metaTag.setAttribute('name', 'viewport');
              metaTag.setAttribute(
                'content',
                'width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no'
              );
              document.head.appendChild(metaTag);
            }
            true;
          `}
          allowsBackForwardNavigationGestures
          sharedCookiesEnabled
          thirdPartyCookiesEnabled
          webviewDebuggingEnabled
          domStorageEnabled
          pullToRefreshEnabled
          originWhitelist={['*']}
          onMessage={handleWebViewMessage}
          onNavigationStateChange={handleNavigationStateChange}
          onLoadStart={handleWebLoadStart}
          onLoadEnd={handleWebViewLoadEnd}
          onContentProcessDidTerminate={() => {
            console.warn('WebView Content Process Did Terminate');
            webViewRef.current?.reload();
          }}
          onError={() => {
            console.error('WebView Error');
            handleWebLoadError();
          }}
          onHttpError={(syntheticEvent) => {
            const { nativeEvent } = syntheticEvent;
            console.error('WebView HTTP Error:', nativeEvent.statusCode);
          }}
        />
      </WebViewContainer>

      <LoginScreenOverlay
        visible={showWebViewLogin}
        onClose={hideLogin}
        webLoginFailure={webLoginFailure}
        onWebLoginFailureHandled={handleWebLoginFailureHandled}
      />
    </Container>
  );
};

const Container = styled(SafeAreaView)`
  flex: 1;
  background-color: ${(props) => props.theme.colors.white};
`;

const WebViewContainer = styled.View`
  flex: 1;
`;

const StyledWebView = styled(WebView)`
  flex: 1;
`;
