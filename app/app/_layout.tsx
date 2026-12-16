import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { Slot } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { Platform } from 'react-native';
import { AuthProvider } from '../contexts/AuthContext';
import { EmotionThemeProvider } from '../contexts/ThemeContext';
import { WebViewProvider } from '../contexts/WebViewContext';
import { loadAppLocale } from '../libs/i18n/appLocale';
import { initSentry } from '../libs/sentry/initSentry';

import * as Sentry from '@sentry/react-native';
import { PostHogProvider } from 'posthog-react-native';
import { posthog } from '@/libs/posthog';

initSentry();
loadAppLocale();
SplashScreen.preventAutoHideAsync();

function RootLayout() {
  useEffect(() => {
    if (Platform.OS === 'web') return;

    activateKeepAwakeAsync();

    return () => {
      deactivateKeepAwake();
    };
  }, []);

  const content = (
    <EmotionThemeProvider>
      <WebViewProvider>
        <AuthProvider>
          <StatusBar style="auto" />
          <Slot />
        </AuthProvider>
      </WebViewProvider>
    </EmotionThemeProvider>
  );
  return posthog ? (
    <PostHogProvider
      client={posthog}
      autocapture={{
        captureScreens: false,
        captureTouches: true,
        propsToCapture: ['ph-label'],
      }}
    >
      {content}
    </PostHogProvider>
  ) : (
    content
  );
}

export default Sentry.wrap(RootLayout);
