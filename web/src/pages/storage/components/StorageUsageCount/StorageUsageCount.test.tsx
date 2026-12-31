import { theme } from '@bombom/shared/theme';
import { ThemeProvider } from '@emotion/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import StorageUsageCount from './StorageUsageCount';
import { queries } from '@/apis/queries';

jest.mock('@bombom/shared/env', () => ({ ENV: {} }));
jest.mock('@/libs/posthog/posthog', () => ({ trackPostHogEvent: jest.fn() }));
jest.mock('@/libs/posthog/exposure', () => ({ observeExposure: jest.fn() }));

const renderCount = (totalCount: number) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, enabled: false } },
  });
  queryClient.setQueryData(queries.articlesStatisticsNewsletters({}).queryKey, {
    totalCount,
    newsletters: [],
  });
  queryClient.setQueryData(queries.bookmarkCount().queryKey, {
    totalElements: 0,
  });

  render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <StorageUsageCount />
      </ThemeProvider>
    </QueryClientProvider>,
  );

  return screen.getByRole('button', {
    name: `보관함 용량 500개 중 ${totalCount}개, 안내 보기`,
  });
};

describe('StorageUsageCount', () => {
  it('용량을 숫자로 보여주고, 누르면 안내를 연다', () => {
    const button = renderCount(312);
    expect(button.textContent).toBe('312 / 500');

    fireEvent.click(button);

    expect(screen.getByText('보관함 용량이란?')).toBeTruthy();
  });

  it('450개부터 경고 색으로 바뀐다', () => {
    const normalColor = getComputedStyle(renderCount(449)).color;
    const warningColor = getComputedStyle(renderCount(450)).color;

    expect(warningColor).not.toBe(normalColor);
  });
});
