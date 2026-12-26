import { theme } from '@bombom/shared/theme';
import { ThemeProvider } from '@emotion/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, within } from '@testing-library/react';
import NewsletterFilterSelect from './NewsletterFilterSelect';
import { queries } from '@/apis/queries';
import { useSearchParamState } from '@/hooks/useSearchParamState';
import type { NewsletterFilters } from '@/types/articles';

jest.mock('@bombom/shared/env', () => ({ ENV: {} }));
jest.mock('@/hooks/useSearchParamState', () => ({
  useSearchParamState: jest.fn(),
}));
jest.mock('@/libs/posthog/posthog', () => ({ trackPostHogEvent: jest.fn() }));

const FILTERS: NewsletterFilters = {
  totalCount: 1011,
  newsletters: [
    { id: 1, name: 'Daily Byte', articleCount: 841, imageUrl: '' },
    { id: 2, name: '뉴닉', articleCount: 170, imageUrl: '' },
    { id: 3, name: '글 없는 뉴스레터', articleCount: 0, imageUrl: '' },
  ],
};

const setNewsletterId = jest.fn();

const renderSelect = (
  selectedNewsletterId: number | null,
  filters: NewsletterFilters = FILTERS,
) => {
  jest
    .mocked(useSearchParamState)
    .mockReturnValue([selectedNewsletterId as never, setNewsletterId]);
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity } },
  });
  queryClient.setQueryData(
    queries.articlesStatisticsNewsletters({}).queryKey,
    FILTERS,
  );

  render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <NewsletterFilterSelect filters={filters} />
      </ThemeProvider>
    </QueryClientProvider>,
  );
};

const openSheet = (buttonName: string) => {
  fireEvent.click(screen.getByRole('button', { name: buttonName }));
  return within(screen.getByRole('dialog'));
};

describe('NewsletterFilterSelect', () => {
  beforeEach(() => setNewsletterId.mockClear());

  it('버튼을 누르면 글이 있는 뉴스레터만 글 수와 함께 시트에 보여준다', () => {
    renderSelect(null);

    const sheet = openSheet('뉴스레터 전체');

    expect(sheet.getByText('1,011')).toBeTruthy();
    expect(sheet.getByText('뉴닉')).toBeTruthy();
    expect(sheet.queryByText('글 없는 뉴스레터')).toBeNull();
  });

  it('뉴스레터를 고르면 필터를 적용하고 시트를 닫는다', () => {
    renderSelect(null);

    fireEvent.click(openSheet('뉴스레터 전체').getByText('뉴닉'));

    expect(setNewsletterId).toHaveBeenCalledWith(2);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('전체를 고르면 필터를 해제한다', () => {
    renderSelect(2);

    fireEvent.click(openSheet('뉴닉').getByText('전체'));

    expect(setNewsletterId).toHaveBeenCalledWith(null);
  });

  it('이미 고른 뉴스레터를 다시 누르면 필터를 바꾸지 않고 시트만 닫는다', () => {
    renderSelect(2);

    fireEvent.click(openSheet('뉴닉').getByText('뉴닉'));

    expect(setNewsletterId).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('이름을 대소문자 구분 없이 검색하고 결과가 없으면 안내한다', () => {
    renderSelect(null);
    const sheet = openSheet('뉴스레터 전체');
    const input = sheet.getByLabelText('뉴스레터 이름 검색');

    fireEvent.change(input, { target: { value: 'byte' } });
    expect(sheet.getByText('Daily Byte')).toBeTruthy();
    expect(sheet.queryByText('뉴닉')).toBeNull();

    fireEvent.change(input, { target: { value: '없는 이름' } });
    expect(sheet.getByText('검색 결과가 없어요')).toBeTruthy();
  });

  it('검색 결과에 고른 뉴스레터가 없어도 버튼에 이름을 보여준다', () => {
    renderSelect(2, { totalCount: 0, newsletters: [] });

    expect(screen.getByRole('button', { name: '뉴닉' })).toBeTruthy();
  });
});
