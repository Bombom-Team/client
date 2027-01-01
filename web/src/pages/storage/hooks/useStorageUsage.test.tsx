import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { useStorageUsage } from './useStorageUsage';

const mockGetStatistics = jest.fn();
const mockGetBookmarks = jest.fn();

jest.mock('@bombom/shared/env', () => ({ ENV: {} }));
jest.mock('@/apis/articles/articles.api', () => ({
  getArticlesStatisticsNewsletters: () => mockGetStatistics(),
}));
jest.mock('@/apis/bookmark/bookmark.api', () => ({
  getBookmarks: (...args: unknown[]) => mockGetBookmarks(...args),
}));

const renderUsageHook = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return renderHook(() => useStorageUsage(), {
    wrapper: ({ children }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });
};

describe('useStorageUsage', () => {
  beforeEach(() => {
    mockGetStatistics.mockReset();
    mockGetBookmarks.mockReset();
    mockGetStatistics.mockResolvedValue({ totalCount: 530, newsletters: [] });
    mockGetBookmarks.mockResolvedValue({ totalElements: 81 });
  });

  it('전체 글 수에서 북마크 수를 뺀 값을 용량으로 준다', async () => {
    const { result } = renderUsageHook();

    await waitFor(() => expect(result.current.usedCount).toBe(449));
    expect(result.current.isNearlyFull).toBe(false);
    expect(mockGetBookmarks).toHaveBeenCalledWith({ size: 1 });
  });

  it.each([
    { totalCount: 531, isNearlyFull: true, isExceeded: false },
    { totalCount: 581, isNearlyFull: true, isExceeded: false },
    { totalCount: 582, isNearlyFull: true, isExceeded: true },
  ])(
    '전체 $totalCount개에서 북마크 81개를 뺀 용량이 500개를 넘을 때만 초과로 알린다',
    async ({ totalCount, isNearlyFull, isExceeded }) => {
      mockGetStatistics.mockResolvedValue({ totalCount, newsletters: [] });
      const { result } = renderUsageHook();

      await waitFor(() =>
        expect(result.current.usedCount).toBe(totalCount - 81),
      );
      expect(result.current.isNearlyFull).toBe(isNearlyFull);
      expect(result.current.isExceeded).toBe(isExceeded);
    },
  );

  it('북마크 수를 못 불러오면 틀린 용량 대신 실패로 알린다', async () => {
    mockGetBookmarks.mockRejectedValue(new Error('fail'));
    const { result } = renderUsageHook();

    await waitFor(() => expect(result.current.isFailed).toBe(true));
    expect(result.current.usedCount).toBeUndefined();
    expect(result.current.isNearlyFull).toBe(false);
  });

  it('다시 요청하면 실패한 요청만 보내고, 끝날 때까지 실패 상태를 유지한다', async () => {
    mockGetBookmarks.mockRejectedValueOnce(new Error('fail'));
    const { result } = renderUsageHook();
    await waitFor(() => expect(result.current.isFailed).toBe(true));

    let resolveBookmarks: (value: { totalElements: number }) => void = () => {};
    mockGetBookmarks.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveBookmarks = resolve;
      }),
    );
    act(() => result.current.retry());

    await waitFor(() => expect(result.current.isRetrying).toBe(true));
    expect(result.current.isFailed).toBe(true);

    act(() => resolveBookmarks({ totalElements: 30 }));

    await waitFor(() => expect(result.current.usedCount).toBe(500));
    expect(result.current.isFailed).toBe(false);
    expect(mockGetStatistics).toHaveBeenCalledTimes(1);
  });
});
