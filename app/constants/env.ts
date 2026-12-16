export const ENV = {
  // Google OAuth Client IDs
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,

  // Web URLs
  webUrl: process.env.EXPO_PUBLIC_WEB_URL ?? '',

  // API URL
  baseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? '',

  // Sentry
  sentryDsn: process.env.EXPO_PUBLIC_SENTRY_DSN ?? '',
  sentryEnvironment: process.env.EXPO_PUBLIC_SENTRY_ENVIRONMENT ?? '',
  posthogProjectToken: process.env.EXPO_PUBLIC_POSTHOG_PROJECT_TOKEN ?? '',
  posthogEnabled: process.env.EXPO_PUBLIC_POSTHOG_ENABLED === 'true',
} as const;
