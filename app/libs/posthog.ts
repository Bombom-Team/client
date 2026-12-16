import { Platform } from 'react-native';
import PostHog from 'posthog-react-native';
import { ENV } from '@/constants/env';

const NATIVE_ACTIONS = new Set([
  'google-login',
  'apple-login',
  'login-close',
  'force-update',
]);

const createPostHog = () => {
  if (__DEV__ || !ENV.posthogEnabled || !ENV.posthogProjectToken) return null;

  try {
    return new PostHog(ENV.posthogProjectToken, {
      host: 'https://us.i.posthog.com',
      captureAppLifecycleEvents: false,
      enableSessionReplay: false,
      disableGeoip: true,
      disableRemoteFeatureFlags: true,
      disableSurveys: true,
      personProfiles: 'identified_only',
      rageClickConfig: { enabled: false },
      before_send: (capture): typeof capture | null => {
        const { event, properties, uuid, timestamp } = capture;
        const common = {
          service: 'bombom',
          surface: 'native',
          platform: Platform.OS,
          schema_version: 1,
          $geoip_disable: true,
          $ip: null,
        };
        if (event === '$identify') {
          const anonymousId = properties?.$anon_distinct_id;
          if (
            typeof anonymousId !== 'string' ||
            !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(anonymousId)
          ) return null;
          return {
            event,
            uuid,
            timestamp,
            properties: {
              $anon_distinct_id: anonymousId,
              ...common,
            },
          };
        }

        const elements = properties?.$elements;
        if (event !== '$autocapture' || !Array.isArray(elements)) return null;

        // 웹뷰 내부 터치와 화면 문구는 제외하고 지정한 네이티브 버튼만 남긴다.
        for (const element of elements) {
          if (!element || typeof element !== 'object' || Array.isArray(element)) continue;
          const label = element['attr__ph-label'];
          if (typeof label !== 'string' || !NATIVE_ACTIONS.has(label)) continue;
          return {
            event,
            uuid,
            timestamp,
            properties: {
              ...common,
              $event_type: 'touch',
              $elements: [{ tag_name: label }],
            },
          };
        }
        return null;
      },
    });
  } catch {
    console.warn('[PostHog] 초기화에 실패했습니다.');
    return null;
  }
};

export const posthog = createPostHog();

let latestRequest = 0;

export const syncPostHogMember = async (memberId: number | null) => {
  if (!posthog) return;
  if (memberId !== null && (!Number.isSafeInteger(memberId) || memberId <= 0)) return;

  const request = ++latestRequest;
  try {
    await posthog.ready();
    // SDK 준비 중 계정이 바뀌면 마지막으로 확인한 회원만 연결한다.
    if (request !== latestRequest) return;

    const currentId = posthog.getDistinctId();
    const nextId = memberId?.toString();
    if (currentId === nextId) return;
    if (/^\d+$/.test(currentId)) posthog.reset();
    if (nextId) posthog.identify(nextId);
  } catch {
    console.warn('[PostHog] 회원 연결에 실패했습니다.');
  }
};
