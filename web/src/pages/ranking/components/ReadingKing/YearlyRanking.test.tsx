import { theme } from '@bombom/shared/theme';
import { ThemeProvider } from '@emotion/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import YearlyRanking from './YearlyRanking';
import { getYearlyReadingRank } from '@/apis/members/members.api';
import { useAuth } from '@/contexts/AuthContext';
import { getMockYearlyRanking } from '@/mocks/datas/readingKingRanking';

jest.mock('@bombom/shared/env', () => ({
  ENV: { baseUrl: 'https://api.example.com' },
}));
jest.mock('@/apis/members/members.api', () => ({
  getYearlyReadingRank: jest.fn(),
}));
jest.mock('@/apis/bomi/bomi.api', () => ({
  getBomiItems: jest.fn().mockResolvedValue([]),
}));
jest.mock('@/contexts/AuthContext', () => ({ useAuth: jest.fn() }));

const renderYearlyRanking = () =>
  render(
    <ThemeProvider theme={theme}>
      <QueryClientProvider client={new QueryClient()}>
        <YearlyRanking />
      </QueryClientProvider>
    </ThemeProvider>,
  );

beforeEach(() => {
  jest.mocked(useAuth).mockReturnValue({
    isLoading: false,
    isProfilePending: false,
    isLoggedIn: false,
    userProfile: undefined,
  });
});

describe('YearlyRanking', () => {
  it('진행 중인 해면 순위가 바뀔 수 있다고 알리고 최고 기록을 붙인다', async () => {
    jest
      .mocked(getYearlyReadingRank)
      .mockResolvedValue(getMockYearlyRanking(20));
    renderYearlyRanking();

    expect(await screen.findByText(/올해 1,556명이/)).not.toBeNull();
    expect(screen.getByText('761개 · 최고 3위 (10·11월)')).not.toBeNull();
    expect(screen.getByText(/순위가 바뀔 수 있어요/)).not.toBeNull();
  });

  it('끝난 해면 순위가 바뀔 수 있다는 말을 하지 않는다', async () => {
    jest.mocked(getYearlyReadingRank).mockResolvedValue({
      ...getMockYearlyRanking(20),
      isClosed: true,
      baseDate: '2026-12-31',
    });
    renderYearlyRanking();

    expect(await screen.findByText(/2026년에 1,556명이/)).not.toBeNull();
    expect(screen.queryByText(/순위가 바뀔 수 있어요/)).toBeNull();
  });

  it('세 명까지는 시상대에, 네 번째부터는 목록에 보여 준다', async () => {
    jest
      .mocked(getYearlyReadingRank)
      .mockResolvedValue(getMockYearlyRanking(20));
    renderYearlyRanking();

    const podium = await screen.findByRole('list', { name: '1위부터 3위까지' });
    expect(within(podium).getAllByRole('listitem')).toHaveLength(3);
    expect(within(podium).queryByText('새벽독서')).toBeNull();
    expect(screen.getByText('새벽독서')).not.toBeNull();
  });
});
