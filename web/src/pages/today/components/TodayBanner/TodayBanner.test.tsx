import { theme } from '@bombom/shared/theme';
import { ThemeProvider } from '@emotion/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import TodayBanner from './TodayBanner';
import type { BomiLook } from '@/apis/bomi/bomi.api';

let resolveBomi: (bomi: BomiLook) => void = () => {};

jest.mock('@bombom/shared/ui-web', () => ({ useDevice: () => 'pc' }));
jest.mock('@/utils/environment', () => ({ isProduction: false }));
// 캐러셀이 @bombom/shared의 theme만 쓰는데, 패키지 루트를 불러오면 API 환경변수를 요구해 theme만 넘긴다
jest.mock('@bombom/shared', () => ({
  theme: jest.requireActual('@bombom/shared/theme').theme,
}));
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
jest.mock('@/hooks/useRecapVisibility', () => ({
  useRecapVisibility: () => ({ visible: true, isPending: false }),
}));
jest.mock('@/apis/queries', () => ({
  queries: {
    myBomi: () => ({
      queryKey: ['members', 'me', 'bomi'],
      queryFn: () =>
        new Promise((resolve) => {
          resolveBomi = resolve;
        }),
    }),
  },
}));
jest.mock('@/libs/posthog/exposure', () => ({
  observeExposure: () => undefined,
  trackCardClick: jest.fn(),
}));
jest.mock('@/components/RecapBanner/RecapBanner', () => ({
  __esModule: true,
  default: () => <a href="/recap">리캡</a>,
}));
jest.mock('./BomiBanner', () => ({
  __esModule: true,
  default: () => <a href="/my/bomi">봄이</a>,
}));
jest.mock('@/components/ReadingInvitation/ReadingInvitation', () => ({
  __esModule: true,
  default: () => <div>읽기 권유</div>,
}));
jest.mock('@/components/Skeleton/Skeleton', () => ({
  __esModule: true,
  default: () => <div>불러오는 중</div>,
}));

const BOMI: BomiLook = {
  pose: 'STANDING',
  items: {
    hair: 1,
    face: 3,
    top: 5,
    bottom: 6,
    shoes: 7,
    head: null,
    neck: null,
    back: null,
  },
};

const renderTodayBanner = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ThemeProvider theme={theme}>
        <TodayBanner />
      </ThemeProvider>
    </QueryClientProvider>,
  );

// 루프 캐러셀은 앞뒤에 복제 슬라이드를 두므로, 지금 보이는(inert가 아닌) 링크를 고른다
const getActiveLink = (name: string) => {
  const link = screen
    .getAllByRole('link', { name, hidden: true })
    .find((element) => !element.closest('[inert]'));
  if (!link) throw new Error(`${name} 링크가 없다`);
  return link;
};

describe('TodayBanner', () => {
  it('봄이 조회 중이면 리캡 배너를 먼저 보여 준다', () => {
    renderTodayBanner();

    expect(getActiveLink('리캡')).toBeTruthy();
    expect(screen.queryByText('불러오는 중')).toBeNull();
  });

  it('리캡 링크에 포커스가 있을 때 봄이 응답이 오면 포커스를 유지하고 넘기지 않는다', async () => {
    jest.useFakeTimers();
    try {
      renderTodayBanner();
      act(() => getActiveLink('리캡').focus());

      await act(async () => resolveBomi(BOMI));
      await act(async () => {
        await jest.runOnlyPendingTimersAsync();
      });
      expect(
        screen.getAllByRole('link', { name: '봄이', hidden: true }),
      ).not.toHaveLength(0);
      expect(document.activeElement).toBe(getActiveLink('리캡'));

      // 포커스가 배너에 있는 동안에는 자동 넘김 간격(5초)이 지나도 리캡에 머문다
      act(() => jest.advanceTimersByTime(6000));
      expect(document.activeElement).toBe(getActiveLink('리캡'));
    } finally {
      jest.useRealTimers();
    }
  });
});
