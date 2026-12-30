import { theme } from '@bombom/shared/theme';
import { ThemeProvider } from '@emotion/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, within } from '@testing-library/react';
import StorageUsageButton from './StorageUsageButton';
import { queries } from '@/apis/queries';

jest.mock('@bombom/shared/env', () => ({ ENV: {} }));
jest.mock('@/libs/posthog/posthog', () => ({ trackPostHogEvent: jest.fn() }));
jest.mock('@/libs/posthog/exposure', () => ({ observeExposure: jest.fn() }));

const handleSelectDelete = jest.fn();

const renderButton = (totalCount?: number, bookmarkCount = 0) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, enabled: false } },
  });
  if (totalCount !== undefined) {
    queryClient.setQueryData(
      queries.articlesStatisticsNewsletters({}).queryKey,
      { totalCount, newsletters: [] },
    );
    queryClient.setQueryData(queries.bookmarkCount().queryKey, {
      totalElements: bookmarkCount,
    });
  }

  render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <StorageUsageButton onSelectDelete={handleSelectDelete} />
      </ThemeProvider>
    </QueryClientProvider>,
  );
};

const getColor = (totalCount: number) => {
  renderButton(totalCount);
  return getComputedStyle(
    screen.getByRole('button', { name: new RegExp(`${totalCount}개`) }),
  ).color;
};

describe('StorageUsageButton', () => {
  beforeEach(() => handleSelectDelete.mockClear());

  it('글 수를 아직 모르면 0개로 보여주지 않는다', () => {
    renderButton();

    expect(screen.queryByRole('button')).toBeNull();
  });

  it('450개부터 경고 색으로 바뀐다', () => {
    expect(getColor(449)).not.toBe(getColor(450));
  });

  it('북마크한 글은 용량에 넣지 않는다', () => {
    renderButton(530, 80);

    expect(
      screen.getByRole('button', {
        name: '보관함 사용량 500개 중 450개, 안내 보기',
      }),
    ).toBeTruthy();
  });

  it('버튼을 누르면 사용량 안내를 열고, 글 삭제를 누르면 닫으면서 알린다', () => {
    renderButton(312);

    fireEvent.click(
      screen.getByRole('button', {
        name: '보관함 사용량 500개 중 312개, 안내 보기',
      }),
    );
    const sheet = within(screen.getByRole('dialog'));
    expect(sheet.getByText('보관함 사용량 312 / 500')).toBeTruthy();

    fireEvent.click(sheet.getByRole('button', { name: '글 삭제' }));

    expect(handleSelectDelete).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
