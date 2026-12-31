import { ApiError } from '@bombom/shared/apis';
import { isWebView } from '@bombom/shared/ui-web';
import { Global } from '@emotion/react';
import Clarity from '@microsoft/clarity';
import {
  MutationCache,
  QueryCache,
  QueryClient,
  matchQuery,
} from '@tanstack/react-query';
import { RouterProvider, createRouter } from '@tanstack/react-router';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ENV } from './apis/env';
import { queries } from './apis/queries';
import PageErrorFallback from './components/PageErrorFallback/PageErrorFallback';
import { STATIC_HEAD_ATTRIBUTE } from './constants/seo';
import {
  DEV_GOOGLE_ANALYTICS_ID,
  GOOGLE_ANALYTICS_ID,
} from './libs/googleAnalytics/constants';
import { initGA } from './libs/googleAnalytics/initGA';
import { initI18n } from './libs/i18n/initI18n';
import { recordMutation } from './libs/posthog/actions';
import { exitFlow } from './libs/posthog/flow';
import { observeInteractions } from './libs/posthog/interactions';
import { initPostHog } from './libs/posthog/posthog';
import { trackVisit } from './libs/posthog/visit';
import { initSentry } from './libs/sentry/initSentry';
import {
  captureMutationError,
  captureQueryError,
  SentryErrorBoundary,
} from './libs/sentry/sentryUtils';
import { initAppFontScale } from './libs/webview/appFontScale';
import NotFound from './pages/system/components/NotFound';
import { routeTree } from './routeTree.gen';
import reset from './styles/reset';
import { isDevelopment, isProduction } from './utils/environment';
import type { MemberViewMonth } from './pages/my-page/types/viewMonth';

if (isProduction) Clarity.init(ENV.clarityProjectId);

if (isDevelopment) initGA(DEV_GOOGLE_ANALYTICS_ID);

if (isProduction) initGA(GOOGLE_ANALYTICS_ID);

initI18n();

if (isWebView()) initAppFontScale();

const EXPECTED_UNAUTHORIZED_QUERY_KEYS = [
  queries.userProfile().queryKey,
  queries.myMonthlyReadingRank().queryKey,
  queries.myStreakReadingRank().queryKey,
];

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      if (error instanceof ApiError && error.status === 401) {
        const isExpectedUnauthorizedQuery =
          EXPECTED_UNAUTHORIZED_QUERY_KEYS.some((queryKey) =>
            matchQuery(
              {
                queryKey,
                exact: true,
              },
              query,
            ),
          );

        // 비로그인 정상 흐름에서 발생 가능한 인증 쿼리 401은 드롭
        if (isExpectedUnauthorizedQuery) return;

        const profileData = queryClient.getQueryData(
          queries.userProfile().queryKey,
        );
        if (profileData) {
          window.location.reload();
          return;
        }
      }

      // profile/me 외 API 401 포함 그 외 모든 에러 → 캡처
      captureQueryError({ error, queryKey: query.queryKey });
    },
  }),
  mutationCache: new MutationCache({
    onMutate: (_, mutation) => recordMutation(mutation, 'start'),
    onSuccess: (_, __, ___, mutation) => recordMutation(mutation, 'success'),
    onError: (error, _, __, mutation) => {
      recordMutation(mutation, 'failure');
      captureMutationError({ error });
    },
  }),
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        // ApiError가 아니라면 네트워크 등 일반 오류 → 최대 3번까지 재시도
        if (!(error instanceof ApiError)) return failureCount < 3;

        // 인증·권한·리소스 오류 → 재시도해도 해결되지 않으므로 즉시 실패
        if ([401, 403, 404].includes(error.status)) return false;

        // 그 외 ApiError(500, 503 등) → 일시적 서버 오류로 보고 최대 3번 재시도
        return failureCount < 3;
      },
    },
    mutations: {
      retry: () => {
        return false; // mutation은 중복 실행 위험 때문에 재시도하지 않음
      },
    },
  },
});

const router = createRouter({
  routeTree,
  context: {
    queryClient,
  },
  scrollRestoration: true,
  defaultNotFoundComponent: NotFound,
  defaultErrorComponent: PageErrorFallback,
});

const resolveScreen = (pathname: string) =>
  router.getMatchedRoutes(pathname, undefined).foundRoute?.fullPath;

initPostHog(resolveScreen);

if (isProduction && ENV.posthogProjectToken) {
  observeInteractions();
  window.addEventListener('pagehide', exitFlow);
}
// 새 화면의 effect보다 먼저 실행되어야 노출과 조회가 이전 방문에 섞이지 않는다.
router.subscribe('onLoad', () => {
  const { pathname } = window.location;
  trackVisit(resolveScreen(pathname) ?? '/unknown', pathname);
});

if (isProduction) {
  initSentry({ router });
}

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
  interface HistoryState {
    subscribeUrl: string;
    recapMonth?: MemberViewMonth;
    // 투데이에서 글 삭제를 누르면 보관함을 글 선택 화면으로 연다
    isSelectingArticles?: boolean;
  }
}

async function enableMocking() {
  if (ENV.enableMsw === 'true') {
    const { worker } = await import('./mocks/browser.ts');

    return worker.start({
      onUnhandledRequest: 'bypass',
      serviceWorker: {
        url: '/mockServiceWorker.js',
        options: {
          scope: '/',
        },
      },
      waitUntilReady: true,
    });
  }
}

// HeadContent가 같은 태그를 다시 넣어 중복되므로 렌더링 전에 지웁니다.
document
  .querySelectorAll(`[${STATIC_HEAD_ATTRIBUTE}]`)
  .forEach((element) => element.remove());

enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Global styles={reset} />
      <SentryErrorBoundary fallback={PageErrorFallback}>
        <RouterProvider router={router} />
      </SentryErrorBoundary>
    </StrictMode>,
  );
});
