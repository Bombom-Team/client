import { useWebView } from '@/contexts/WebViewContext';
import { getMessages } from '@/libs/i18n/messages';
import { useCallback, useEffect, useState } from 'react';
import { Alert, BackHandler, Platform } from 'react-native';
import { WebViewNavigation } from 'react-native-webview';

const useAndroidNavigationState = () => {
  const [canGoBack, setCanGoBack] = useState(false);
  const { webViewRef } = useWebView();

  const handleNavigationStateChange = useCallback(
    (navState: WebViewNavigation) => {
      setCanGoBack(navState.canGoBack);
    },
    [],
  );

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const onBackPress = () => {
      if (canGoBack) {
        webViewRef.current?.goBack();
      } else {
        const { exitApp } = getMessages();
        Alert.alert(exitApp.title, exitApp.message, [
          { text: exitApp.cancel, style: 'cancel' },
          {
            text: exitApp.exit,
            style: 'destructive',
            onPress: () => BackHandler.exitApp(),
          },
        ]);
      }

      return true; // 뒤로가기 버튼 비활성화
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      onBackPress,
    );

    return () => backHandler.remove();
  }, [canGoBack, webViewRef]);

  return {
    handleNavigationStateChange,
  };
};

export default useAndroidNavigationState;
