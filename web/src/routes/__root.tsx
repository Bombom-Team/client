import { theme } from '@bombom/shared/theme';
import { Toast, useDevice } from '@bombom/shared/ui-web';
import { ThemeProvider } from '@emotion/react';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
} from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';
import { t } from 'i18next';
import LiteracyAttemptClaimer from '@/components/LiteracyAttemptClaimer/LiteracyAttemptClaimer';
import RouteTransition from '@/components/RouteTransition/RouteTransition';
import { AuthProvider } from '@/contexts/AuthContext';
import GoogleAnalyticsTracker from '@/libs/googleAnalytics/GoogleAnalyticsTracker';
import { useReferrerTracking } from '@/libs/googleAnalytics/useReferrerTracking';
import { useWebViewAuth } from '@/libs/webview/useWebViewAuth';
import WebViewReadyNotifier from '@/libs/webview/WebViewReadyNotifier';
import WebViewRoutingHandler from '@/libs/webview/WebViewRoutingHandler';
import { queryClient } from '@/main';
import { isDevelopment, isLocal } from '@/utils/environment';
import type { QueryClient } from '@tanstack/react-query';
import type { redirect } from '@tanstack/react-router';

// 하단 탭이 없는 화면에서도 토스트 위치가 달라지지 않게 모바일은 항상 탭 높이만큼 띄운다.
const MOBILE_TOAST_OFFSET = `calc(${theme.heights.bottomNav} + ${theme.safeArea.bottom} + 12px)`;

interface BomBomRouterContext {
  queryClient: QueryClient;
}

const RootComponent = () => {
  useReferrerTracking();
  useWebViewAuth();

  const device = useDevice();
  const isMobile = device !== 'pc';
  const showDevtools = isLocal || isDevelopment;

  return (
    <>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider theme={theme}>
          <AuthProvider>
            <GoogleAnalyticsTracker />
            <LiteracyAttemptClaimer />
            {/* 앱은 WEB_READY를 받은 뒤 알림 이동을 보내므로 그보다 먼저 listener를 등록한다 */}
            <WebViewRoutingHandler />
            <WebViewReadyNotifier />
            <RouteTransition>
              <Outlet />
            </RouteTransition>
            <Toast offset={isMobile ? MOBILE_TOAST_OFFSET : undefined} />
          </AuthProvider>
        </ThemeProvider>
        {showDevtools && (
          <ReactQueryDevtools
            initialIsOpen={false}
            buttonPosition="bottom-left"
          />
        )}
      </QueryClientProvider>
      <TanStackRouterDevtools position="bottom-right" />
    </>
  );
};

export const Route = createRootRouteWithContext<BomBomRouterContext>()({
  head: () => ({
    meta: [
      { title: t('meta.title.default') },
      {
        name: 'description',
        content: '봄봄 - 뉴스레터, 아티클, 트렌드 정보를 한 곳에!',
      },
      { property: 'og:title', content: '봄봄' },
      {
        property: 'og:description',
        content: '봄봄 - 뉴스레터, 아티클, 트렌드 정보를 한 곳에!',
      },
      { property: 'og:type', content: 'website' },
      {
        property: 'og:image',
        content: 'https://www.bombom.news/assets/png/og-image.png',
      },
      { property: 'og:image:alt', content: '봄봄 로고' },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: '봄봄' },
      {
        name: 'twitter:description',
        content: '봄봄 - 뉴스레터, 아티클, 트렌드 정보를 한 곳에!',
      },
      {
        name: 'twitter:image',
        content: 'https://www.bombom.news/assets/png/og-image.png',
      },
      { name: 'twitter:image:alt', content: '봄봄 로고' },
      { name: 'robots', content: 'index, follow' },
    ],
  }),
  component: () => (
    <>
      <HeadContent />
      <RootComponent />
    </>
  ),
  beforeLoad: async (): Promise<void | ReturnType<typeof redirect>> => {
    // const maintenancePath = '/maintenance';

    // try {
    //   const response = await fetch(ENV.monitoringStatusUrl, {
    //     cache: 'no-store',
    //   });

    //   if (!response.ok) {
    //     throw new Error(`Failed to fetch status: ${response.status}`);
    //   }

    //   const prometheusResult = (await response.json()) as PrometheusResponse;
    //   const status =
    //     prometheusResult.data.result[0]?.value[1] ?? SERVER_STATUS.off;

    //   const isServerOn = status === SERVER_STATUS.on;

    //   if (!isServerOn && location.pathname !== maintenancePath) {
    //     return redirect({ to: maintenancePath });
    //   } else if (isServerOn && location.pathname === maintenancePath) {
    //     return redirect({ to: '/' });
    //   }
    // } catch (err) {
    //   console.error('Server status check failed:', err);
    //   if (location.pathname !== maintenancePath) {
    //     return redirect({ to: maintenancePath });
    //   }
    // }

    return;
  },
});
