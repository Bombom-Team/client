import { theme } from '@bombom/shared/theme';
import { ThemeProvider } from '@emotion/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import MonthlyRanking from './MonthlyRanking';
import { getMonthlyReadingRank } from '@/apis/members/members.api';
import { useAuth } from '@/contexts/AuthContext';
import type { GetMonthlyReadingRankResponse } from '@/apis/members/members.api';

jest.mock('@bombom/shared/env', () => ({
  ENV: { baseUrl: 'https://api.example.com' },
}));
jest.mock('@/apis/members/members.api', () => ({
  getMonthlyReadingRank: jest.fn(),
}));
jest.mock('@/apis/bomi/bomi.api', () => ({
  getBomiItems: jest.fn().mockResolvedValue([]),
}));
jest.mock('@/contexts/AuthContext', () => ({ useAuth: jest.fn() }));

const mockMonthlyRanking = (
  readers: { nickname: string; rank: number; monthlyReadCount: number }[],
) => {
  const response: GetMonthlyReadingRankResponse = {
    rankingUpdatedAt: '2027-01-01T00:10:00',
    nextRefreshAt: '2027-01-01T00:20:00',
    serverTime: '2027-01-01T00:12:00',
    data: readers.map((reader) => ({
      ...reader,
      rankChange: null,
      isNew: false,
      leagueTier: null,
    })),
  };
  jest.mocked(getMonthlyReadingRank).mockResolvedValue(response);
};

const renderMonthlyRanking = () =>
  render(
    <ThemeProvider theme={theme}>
      <QueryClientProvider client={new QueryClient()}>
        <MonthlyRanking />
      </QueryClientProvider>
    </ThemeProvider>,
  );

beforeEach(() => {
  jest.mocked(getMonthlyReadingRank).mockReset();
  jest.mocked(useAuth).mockReturnValue({
    isLoading: false,
    isProfilePending: false,
    isLoggedIn: false,
    userProfile: undefined,
  });
});

describe('MonthlyRanking', () => {
  it('새 달에 아직 읽지 않은 사람은 순위에 올리지 않는다', async () => {
    mockMonthlyRanking([
      { nickname: '일찍읽은이', rank: 1, monthlyReadCount: 2 },
      { nickname: '안읽은이', rank: 2, monthlyReadCount: 0 },
    ]);
    renderMonthlyRanking();

    expect(await screen.findByText('일찍읽은이')).not.toBeNull();
    expect(screen.queryByText('안읽은이')).toBeNull();
  });

  it('아무도 읽지 않았으면 시상대 대신 안내를 보여 준다', async () => {
    mockMonthlyRanking([
      { nickname: '안읽은이', rank: 1, monthlyReadCount: 0 },
      { nickname: '역시안읽은이', rank: 1, monthlyReadCount: 0 },
    ]);
    renderMonthlyRanking();

    expect(await screen.findByText(/아직 순위가 없어요/)).not.toBeNull();
    expect(screen.queryByText('안읽은이')).toBeNull();
  });

  it('20위까지 먼저 보여 주고 더 보기를 누를 때마다 다음 순위를 이어 붙인다', async () => {
    mockMonthlyRanking(
      Array.from({ length: 45 }, (_, index) => ({
        nickname: `독자${index + 1}`,
        rank: index + 1,
        monthlyReadCount: 100 - index,
      })),
    );
    renderMonthlyRanking();

    expect(await screen.findByText('독자20')).not.toBeNull();
    expect(screen.queryByText('독자21')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: '21~40위 더 보기' }));
    expect(screen.getByText('독자1')).not.toBeNull();
    expect(screen.getByText('독자40')).not.toBeNull();
    expect(screen.queryByText('독자41')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: '41~45위 더 보기' }));
    expect(screen.getByText('독자45')).not.toBeNull();
    expect(screen.queryByRole('button', { name: /더 보기/ })).toBeNull();
  });

  it('순위와 남은 시간을 한 번의 조회로 보여 준다', async () => {
    mockMonthlyRanking([{ nickname: '독자1', rank: 1, monthlyReadCount: 3 }]);
    renderMonthlyRanking();

    await screen.findByText('독자1');
    expect(getMonthlyReadingRank).toHaveBeenCalledTimes(1);
    expect(getMonthlyReadingRank).toHaveBeenCalledWith({ limit: 60 });
  });
});
