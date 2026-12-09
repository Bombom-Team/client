import { ConfigContext, ExpoConfig } from 'expo/config';
import { version } from './package.json';

// 개발 버전 config
// const APP_CONFIG = {
//   name: '봄봄-개발',
//   slug: 'bombom_dev',
//   color: '#FE5E04',
//   bundleIdentifier: 'com.antarctica.bombom.dev',
//   icon: './app/assets/images/logo.png',
// };

const APP_CONFIG = {
  name: '봄봄',
  slug: 'bombom',
  color: '#FE5E04',
  bundleIdentifier: 'com.antarctica.bombom',
  icon: './app/assets/images/logo.png',
};

const EAS_PROJECT_ID = 'd2ce3cbd-5c00-4471-8f7f-b4309d071e84';

const SENTRY_RN_ORGANIZATION = process.env.SENTRY_RN_ORG;
const SENTRY_RN_PROJECT = process.env.SENTRY_RN_PROJECT;
const SENTRY_RN_REQUIRE_PLUGIN_CONFIG =
  process.env.SENTRY_RN_REQUIRE_PLUGIN_CONFIG === 'true';
const IS_RUNTIME_SENTRY_ENABLED = Boolean(
  process.env.EXPO_PUBLIC_SENTRY_DSN &&
    process.env.EXPO_PUBLIC_SENTRY_ENVIRONMENT,
);

if (
  SENTRY_RN_REQUIRE_PLUGIN_CONFIG &&
  IS_RUNTIME_SENTRY_ENABLED &&
  (!SENTRY_RN_ORGANIZATION || !SENTRY_RN_PROJECT)
) {
  const missingVariables = [
    !SENTRY_RN_ORGANIZATION && 'SENTRY_RN_ORG',
    !SENTRY_RN_PROJECT && 'SENTRY_RN_PROJECT',
  ].filter(Boolean);

  throw new Error(
    `Runtime Sentry is enabled but requires ${missingVariables.join(', ')}`,
  );
}

export default ({ config }: ConfigContext): ExpoConfig => {
  return {
    ...config,
    name: APP_CONFIG.name,
    slug: APP_CONFIG.slug,
    version,
    runtimeVersion: {
      policy: 'fingerprint',
    },
    updates: {
      url: `https://u.expo.dev/${EAS_PROJECT_ID}`,
      fallbackToCacheTimeout: 3000,
    },
    orientation: 'default',
    icon: APP_CONFIG.icon,
    scheme: 'bombom',
    userInterfaceStyle: 'automatic',
    newArchEnabled: true,
    ios: {
      supportsTablet: true,
      googleServicesFile:
        process.env.GOOGLE_SERVICE_INFO_PLIST ?? './GoogleService-Info.plist',
      infoPlist: {
        UIBackgroundModes: ['remote-notification'],
        NSExceptionDomains: {
          'bombom.news': {
            NSIncludesSubdomains: true,
            NSTemporaryExceptionAllowsInsecureHTTPLoads: true,
            NSTemporaryExceptionMinimumTLSVersion: 'TLSv1.2',
          },
        },
        NSAppTransportSecurity: {
          NSAllowsArbitraryLoads: true,
        },
      },
      bundleIdentifier: APP_CONFIG.bundleIdentifier,
      config: {
        usesNonExemptEncryption: false, // 수출 규정 관련 문서 누락됨 메시지 해결
      },
    },
    android: {
      adaptiveIcon: {
        foregroundImage: './app/assets/images/logo-android.png',
        backgroundColor: APP_CONFIG.color,
      },
      edgeToEdgeEnabled: true,
      package: APP_CONFIG.bundleIdentifier,
      googleServicesFile:
        process.env.GOOGLE_SERVICES_JSON ?? './google-services.json',
      blockedPermissions: ['com.google.android.gms.permission.AD_ID'],
    },
    web: {
      bundler: 'metro',
      output: 'static',
      favicon: APP_CONFIG.icon,
    },
    plugins: [
      'expo-router',
      [
        'expo-splash-screen',
        {
          image: APP_CONFIG.icon,
          imageWidth: 200,
          resizeMode: 'contain',
          backgroundColor: APP_CONFIG.color,
        },
      ],
      [
        '@react-native-google-signin/google-signin',
        {
          iosUrlScheme:
            'com.googleusercontent.apps.190361254930-1464b7md34crhu077urc0hsvtsmb5ks5',
        },
      ],
      [
        'expo-apple-authentication',
        {
          appleTeamId: '95A4G29D26',
        },
      ],
      'expo-secure-store',
      'expo-localization',
      'expo-web-browser',
      [
        'expo-web-browser',
        {
          experimentalLauncherActivity: true,
        },
      ],
      [
        'expo-build-properties',
        {
          android: {
            usesCleartextTraffic: true,
            enableMinifyInReleaseBuilds: true,
            enableShrinkResourcesInReleaseBuilds: true,
          },
          ios: {
            useFrameworks: 'static',
            buildReactNativeFromSource: true,
          },
        },
      ],
      [
        'expo-notifications',
        {
          icon: './app/assets/images/logo-android.png',
          color: APP_CONFIG.color,
        },
      ],
      [
        'expo-media-library',
        {
          photosPermission: false,
          savePhotosPermission:
            '다운로드한 이미지를 사진 앱에 저장하기 위해 접근 권한이 필요합니다.',
          isAccessMediaLocationEnabled: false,
          granularPermissions: [],
        },
      ],
      '@react-native-firebase/app',
      '@react-native-firebase/messaging',
      ...(SENTRY_RN_ORGANIZATION && SENTRY_RN_PROJECT
        ? [
            [
              '@sentry/react-native/expo',
              {
                organization: SENTRY_RN_ORGANIZATION,
                project: SENTRY_RN_PROJECT,
                experimental_android: {
                  enableAndroidGradlePlugin: true,
                  includeNativeSources: false,
                },
              },
            ] as NonNullable<ExpoConfig['plugins']>[number],
          ]
        : []),
      './plugins/withAndroidManifestFix',
      './plugins/withIosPodBuildFix',
    ],

    experiments: {
      typedRoutes: true,
    },

    extra: {
      router: {},
      eas: {
        projectId: EAS_PROJECT_ID,
      },
    },
    owner: 'antarctica-bombom',
  };
};
