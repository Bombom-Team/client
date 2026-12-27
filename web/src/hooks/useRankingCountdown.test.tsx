import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { useRankingCountdown } from './useRankingCountdown';
import { getMonthlyReadingRank } from '@/apis/members/members.api';
import type { PropsWithChildren } from 'react';

jest.mock('@bombom/shared/env', () => ({
  ENV: { baseUrl: 'https://api.example.com' },
}));
jest.mock('@/apis/members/members.api', () => ({
  getMonthlyReadingRank: jest.fn(),
}));

const Wrapper = ({ children }: PropsWithChildren) => (
  <QueryClientProvider client={new QueryClient()}>
    {children}
  </QueryClientProvider>
);

const MAX_RENDER_COUNT = 10;

// 렌더링이 1ms 안에 끝나면 현재 시각이 그대로라 문제가 드러나지 않는다. 실제 화면처럼 시간이 걸리게 한다.
const spendRenderTime = () => {
  const startedAt = Date.now();
  while (Date.now() - startedAt < 2);
};

describe('useRankingCountdown', () => {
  it('순위를 불러오는 동안 쉬지 않고 다시 그리지 않는다', async () => {
    jest.mocked(getMonthlyReadingRank).mockReturnValue(new Promise(() => {}));
    let renderCount = 0;

    renderHook(
      () => {
        renderCount += 1;
        // 끝없이 반복되면 테스트가 멈추므로 상한을 넘으면 시간을 쓰지 않는다.
        if (renderCount <= MAX_RENDER_COUNT) spendRenderTime();
        return useRankingCountdown(20);
      },
      { wrapper: Wrapper },
    );
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 300));
    });

    expect(renderCount).toBeLessThan(MAX_RENDER_COUNT);
  });
});
