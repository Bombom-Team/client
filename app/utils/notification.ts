import messaging, {
  AuthorizationStatus,
} from '@react-native-firebase/messaging';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Linking, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ASYNC_STORAGE_KEY } from '@/constants/asyncStorage';
import { getMessages } from '@/libs/i18n/messages';
import { getDeviceUUID } from '@/utils/device';
import { startActivityAsync, ActivityAction } from 'expo-intent-launcher';
import { applicationId, nativeApplicationVersion } from 'expo-application';
import { trackNative } from '@/libs/posthog';
import type { RNToWebMessage } from '@bombom/shared';

// 안드로이드 알림 채널 생성
export const createAndroidChannel = async () => {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: getMessages().notificationChannel.defaultName,
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
};

const isPermissionUndetermined = async () => {
  try {
    const { status } = await Notifications.getPermissionsAsync();
    return status === 'undetermined';
  } catch {
    return false;
  }
};

// 권한 창이 닫힌 뒤 앱 활성화 알림이 늦게 오는 경우까지 같은 요청으로 본다.
const PERMISSION_REQUEST_SETTLE_MS = 3000;
let isRequestingPermission = false;
let permissionRequestEndedAt = 0;

export const isPermissionRequestInProgress = () =>
  isRequestingPermission ||
  Date.now() - permissionRequestEndedAt < PERMISSION_REQUEST_SETTLE_MS;

// 사용자 알림 권한 요청
export const requestNotificationPermission = async () => {
  isRequestingPermission = true;
  try {
    // 이미 응답한 사용자에게는 시스템 창이 뜨지 않으므로 첫 요청만 센다.
    const isFirstRequest = await isPermissionUndetermined();
    const reportResult = (enabled: boolean) => {
      if (isFirstRequest) {
        trackNative('notification_permission_result', {
          trigger: 'request',
          enabled,
        });
      }
      return enabled;
    };
    if (isFirstRequest) {
      trackNative('notification_permission_requested', { trigger: 'request' });
    }

    if (Platform.OS === 'ios') {
      const auth = await messaging().requestPermission();

      return reportResult(
        auth === AuthorizationStatus.AUTHORIZED ||
          auth === AuthorizationStatus.PROVISIONAL,
      );
    }

    if (Platform.OS === 'android') {
      const { status } = await Notifications.requestPermissionsAsync();

      return reportResult(status === 'granted');
    }

    return false;
  } catch (error) {
    console.error('권한 요청 실패:', error);
    return false;
  } finally {
    isRequestingPermission = false;
    permissionRequestEndedAt = Date.now();
  }
};

export const checkNotificationPermission = async () => {
  if (!Device.isDevice) {
    return false;
  }

  if (Platform.OS === 'ios') {
    const iosGrantedStatus = await messaging().hasPermission();
    return (
      iosGrantedStatus === AuthorizationStatus.AUTHORIZED ||
      iosGrantedStatus === AuthorizationStatus.PROVISIONAL
    );
  }

  if (Platform.OS === 'android') {
    const { status } = await Notifications.getPermissionsAsync();
    return status === 'granted';
  }

  return false;
};

export const goToSystemPermission = async () => {
  try {
    if (Platform.OS === 'ios') {
      await Linking.openSettings();
      trackNative('device_settings_opened');
    }

    if (Platform.OS === 'android') {
      await startActivityAsync(ActivityAction.APP_NOTIFICATION_SETTINGS, {
        extra: {
          'android.provider.extra.APP_PACKAGE': applicationId,
          app_package: applicationId,
        },
      });
      trackNative('device_settings_opened');
    }
  } catch (error) {
    console.error('알림 권한 설정을 여는데 실패했습니다. :', error);
  }
};

export const getFCMToken = async () => {
  try {
    const isPermissionGranted = await checkNotificationPermission();
    if (!isPermissionGranted) {
      throw new Error('푸시 알림 권한이 없습니다.');
    }

    const token = await messaging().getToken();
    return token;
  } catch (error) {
    console.error('FCM 토큰을 가져오는데 실패했습니다.', error);
  }
};

export const updateMemberId = async (id: number) => {
  try {
    await AsyncStorage.setItem(ASYNC_STORAGE_KEY.memberId, String(id));
  } catch (error) {
    console.error('memberId 저장에 실패했습니다.', error);
  }
};

export const getMemberId = async () => {
  try {
    const memberIdString = await AsyncStorage.getItem(
      ASYNC_STORAGE_KEY.memberId,
    );
    return Number(memberIdString);
  } catch (error) {
    console.error('memberId 조회에 실패했습니다.', error);
  }
};

export const getNotificationUrl = (data: Record<string, unknown>) => {
  switch (data.notificationType) {
    case 'ARTICLE':
      return `/articles/${data.articleId}`;
    case 'EVENT':
      return '/event';
    case 'INQUIRY_MESSAGE_ARRIVAL': {
      const roomId = Number(data.roomId);
      if (Number.isNaN(roomId)) return null;
      return `/support/inquiry/${roomId}`;
    }
    case 'LEAGUE_DEMOTION':
      return '/ranking';
  }

  // 챌린지 할 일 알림은 notificationType이 DEFAULT라 category로 구분한다.
  // 챌린지 화면은 진행 중이면 데일리 가이드, 끝났으면 회고로 이동한다.
  if (
    data.category === 'CHALLENGE_START' ||
    data.category === 'CHALLENGE_TODO_REMINDER'
  ) {
    const challengeId = Number(data.challengeId);
    if (!Number.isInteger(challengeId) || challengeId <= 0) return null;
    return `/challenge/${challengeId}`;
  }

  return null;
};

export type NotificationRoutingPayload = Extract<
  RNToWebMessage,
  { type: 'NOTIFICATION_ROUTING' }
>['payload'];

const toOptionalNumber = (value: unknown) => {
  if (value === undefined || value === null || value === '') return undefined;
  const number = Number(value);
  return Number.isNaN(number) ? undefined : number;
};

// 웹이 알림 열림을 발송 건과 연결해 기록할 수 있도록 알림 data의 식별자를 함께 보낸다.
export const getNotificationRoutingPayload = async (
  data: Record<string, unknown>,
): Promise<NotificationRoutingPayload | null> => {
  const url = getNotificationUrl(data);
  if (!url) return null;

  const category = data.category ?? data.notificationType;
  const memberId = await getMemberId();
  const deviceUuid = await getDeviceUUID();

  return {
    url,
    category: typeof category === 'string' ? category : undefined,
    notificationId: toOptionalNumber(data.notificationId),
    scheduleId: toOptionalNumber(data.scheduleId),
    memberId: memberId || undefined,
    deviceUuid,
    platform: Platform.OS === 'ios' ? 'IOS' : 'ANDROID',
    appVersion: nativeApplicationVersion ?? undefined,
  };
};
