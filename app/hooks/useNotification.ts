import { useEffect, useCallback, useRef } from 'react';
import { Alert, Linking } from 'react-native';
import * as Sentry from '@sentry/react-native';
import * as Notifications from 'expo-notifications';
import messaging from '@react-native-firebase/messaging';
import type { FirebaseMessagingTypes } from '@react-native-firebase/messaging';
import {
  checkNotificationPermission,
  createAndroidChannel,
  getFCMToken,
  getMemberId,
  getNotificationRoutingPayload,
  requestNotificationPermission,
} from '@/utils/notification';
import type { NotificationRoutingPayload } from '@/utils/notification';
import { useWebView } from '@/contexts/WebViewContext';
import { getDeviceUUID } from '@/utils/device';
import { putFCMToken } from '@/apis/notification';
import { getMessages } from '@/libs/i18n/messages';
import { useAppLocale } from '@/libs/i18n/appLocale';
import { trackNative } from '@/libs/posthog';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const WEB_READY_TIMEOUT_MS = 10_000;

// onTokenRefreshed: 앱 실행 중 FCM 토큰이 갱신되어 서버에 다시 등록한 뒤 호출한다.
const useNotification = (
  reloadWebView: () => void,
  onTokenRefreshed?: () => void,
) => {
  const { sendMessageToWeb } = useWebView();
  const locale = useAppLocale();
  const isRegisteringRef = useRef(false);
  const isWebReadyRef = useRef(false);
  const pendingNotificationRef = useRef<NotificationRoutingPayload | null>(
    null,
  );
  const hasHandledInitialNotificationRef = useRef(false);
  const readyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isWaitingForRetryRef = useRef(false);
  const latestTapIdRef = useRef(0);

  const clearReadyTimer = useCallback(() => {
    if (readyTimerRef.current) clearTimeout(readyTimerRef.current);
    readyTimerRef.current = null;
  }, []);

  const showReadyError = useCallback(() => {
    if (!pendingNotificationRef.current || isWaitingForRetryRef.current) return;
    clearReadyTimer();
    isWaitingForRetryRef.current = true;
    const { webLoadError } = getMessages();
    Alert.alert(
      webLoadError.title,
      webLoadError.message,
      [
        {
          text: webLoadError.close,
          style: 'cancel',
          onPress: () => {
            pendingNotificationRef.current = null;
            isWaitingForRetryRef.current = false;
          },
        },
        {
          text: webLoadError.retry,
          onPress: () => {
            isWaitingForRetryRef.current = false;
            isWebReadyRef.current = false;
            readyTimerRef.current = setTimeout(showReadyError, WEB_READY_TIMEOUT_MS);
            reloadWebView();
          },
        },
      ],
      { cancelable: false },
    );
  }, [clearReadyTimer, reloadWebView]);

  useEffect(() => clearReadyTimer, [clearReadyTimer]);

  // 웹이 준비 신호를 보내기 전에 보낸 메시지는 웹이 받지 못하므로 준비될 때까지 보관한다.
  const routeToNotificationUrl = useCallback(
    (payload: NotificationRoutingPayload) => {
      if (!isWebReadyRef.current) {
        pendingNotificationRef.current = payload;
        if (!readyTimerRef.current && !isWaitingForRetryRef.current) {
          readyTimerRef.current = setTimeout(showReadyError, WEB_READY_TIMEOUT_MS);
        }
        return;
      }

      sendMessageToWeb({
        type: 'NOTIFICATION_ROUTING',
        payload,
      });
    },
    [sendMessageToWeb, showReadyError],
  );

  const handleWebLoadStart = useCallback(() => {
    isWebReadyRef.current = false;
  }, []);

  const handleWebReady = useCallback(() => {
    if (isWaitingForRetryRef.current) return;
    isWebReadyRef.current = true;
    clearReadyTimer();

    const payload = pendingNotificationRef.current;
    if (!payload) return;

    pendingNotificationRef.current = null;
    routeToNotificationUrl(payload);
  }, [clearReadyTimer, routeToNotificationUrl]);

  const registerFCMToken = useCallback(async () => {
    if (isRegisteringRef.current) {
      console.log('FCM 토큰 등록이 이미 진행 중입니다.');
      return;
    }

    try {
      isRegisteringRef.current = true;

      const memberId = await getMemberId();
      if (!memberId) return;

      const granted = await requestNotificationPermission();
      if (!granted) return;

      const deviceUuid = await getDeviceUUID();
      const token = await getFCMToken();

      if (token && deviceUuid) {
        await putFCMToken({
          memberId,
          deviceUuid,
          token,
        });

        console.log('FCM 토큰이 성공적으로 등록되었습니다.');
      }
    } catch (error) {
      console.error('FCM 토큰 등록에 실패했습니다.', error);
    } finally {
      isRegisteringRef.current = false;
    }
  }, []);

  // 알림 식별자 조회가 겹치면 먼저 누른 알림이 늦게 끝날 수 있어, 마지막에 누른 알림으로만 이동한다.
  // 탭 순번은 조회를 시작하기 전에 받아야 조회 중에 들어온 탭과 순서를 비교할 수 있다.
  const createTapId = useCallback(() => {
    latestTapIdRef.current += 1;
    return latestTapIdRef.current;
  }, []);

  const routeToLatestTap = useCallback(
    async (tapId: number, data: Record<string, unknown>) => {
      const category = data.category ?? data.notificationType;
      trackNative('notification_opened', {
        category: typeof category === 'string' ? category : undefined,
        notification_id: Number(data.notificationId),
        schedule_id: Number(data.scheduleId),
      });
      const payload = await getNotificationRoutingPayload(data);
      if (payload && tapId === latestTapIdRef.current) {
        routeToNotificationUrl(payload);
      }
    },
    [routeToNotificationUrl],
  );

  const routeToTappedNotification = useCallback(
    (data: Record<string, unknown>) => routeToLatestTap(createTapId(), data),
    [createTapId, routeToLatestTap],
  );

  // 앱 종료 상태에서 알림을 탭한 경우
  // WebView를 다시 불러올 때마다 호출되므로, iOS에 남아 있는 이전 탭으로 다시 이동하지 않게 한 번만 처리한다.
  const coldStartNotificationOpen = useCallback(async () => {
    if (hasHandledInitialNotificationRef.current) return;
    hasHandledInitialNotificationRef.current = true;

    const tapId = createTapId();
    try {
      const message = await messaging().getInitialNotification();
      if (!message) {
        const url = await Linking.getInitialURL();
        trackNative('app_opened', { trigger: url ? 'deeplink' : 'direct' });
        return;
      }
      trackNative('app_opened', { trigger: 'notification' });

      await routeToLatestTap(tapId, message.data ?? {});
    } catch (error) {
      console.error('앱 종료 상태의 알림 수신에 문제가 발생했습니다.', error);
    }
  }, [createTapId, routeToLatestTap]);

  const onNotification = useCallback(() => {
    coldStartNotificationOpen();

    // FCM 토큰 갱신 리스너: 토큰이 변경되면 자동으로 서버에 업데이트
    const unsubscribeTokenRefresh = messaging().onTokenRefresh(async () => {
      console.log('FCM 토큰이 갱신되었습니다');
      try {
        await registerFCMToken();
        onTokenRefreshed?.();
      } catch (error) {
        console.error('FCM 토큰 갱신 중 오류 발생:', error);
      }
    });

    // FCM 포그라운드 메시지 리스너: 앱이 열려있을 때 FCM 메시지를 받으면 즉시 로컬 알림으로 표시
    const unsubscribe = messaging().onMessage(
      async (remoteMessage: FirebaseMessagingTypes.RemoteMessage) => {
        if (!remoteMessage.notification) return;

        // 권한이 없으면 iOS가 로컬 알림 저장을 거절한다. 그 rejection을 올리지 않는다.
        let permissionGranted = false;
        try {
          permissionGranted = await checkNotificationPermission();
          if (!permissionGranted) return;

          await Notifications.scheduleNotificationAsync({
            content: {
              title: remoteMessage.notification.title,
              body: remoteMessage.notification.body,
              data: remoteMessage.data,
            },
            trigger: null, // 즉시 표시 (타이머 없음)
          });
        } catch (error) {
          console.error('포그라운드 알림 표시에 실패했습니다.', error);
          if (permissionGranted) {
            Sentry.captureException(error);
          }
        }
      },
    );

    // 백그라운드에서 알림을 탭한 경우
    const unsubscribeNotificationOpened = messaging().onNotificationOpenedApp(
      (remoteMessage: FirebaseMessagingTypes.RemoteMessage) => {
        routeToTappedNotification(remoteMessage.data ?? {});
      },
    );

    // 포그라운드에서 띄운 로컬 알림을 탭한 경우
    const responseListener =
      Notifications.addNotificationResponseReceivedListener((response) => {
        const { content, trigger } = response.notification.request;

        // 원격 푸시 탭은 Firebase 리스너가 처리한다. iOS는 같은 탭을 여기로도 보내지만 data가 비어 있다.
        if (trigger && 'type' in trigger && trigger.type === 'push') return;

        routeToTappedNotification(content.data ?? {});
      });

    // 클린업
    return () => {
      unsubscribeTokenRefresh();
      unsubscribe();
      unsubscribeNotificationOpened();
      responseListener.remove();
    };
  }, [
    coldStartNotificationOpen,
    onTokenRefreshed,
    registerFCMToken,
    routeToTappedNotification,
  ]);

  useEffect(() => {
    createAndroidChannel();
  }, [locale]);

  return {
    onNotification,
    registerFCMToken,
    handleWebLoadStart,
    handleWebReady,
    handleWebLoadError: showReadyError,
  };
};

export default useNotification;
