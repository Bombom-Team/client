import { theme } from '@bombom/shared/theme';
import { ThemeProvider } from '@emotion/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import LeagueRankingContent from './LeagueRankingContent';
import {
  getLeagueGroup,
  getLeagues,
  getMyLeague,
} from '@/apis/league/league.api';
import { LEAGUE_TIERS } from '@/constants/league';
import { useAuth } from '@/contexts/AuthContext';
import {
  getMockLeagueMembers,
  LEAGUE_GROUP_COUNTS,
  MOCK_LEAGUE_RECORD,
} from '@/mocks/datas/league';
import type { PropsWithChildren } from 'react';

jest.mock('@bombom/shared/env', () => ({
  ENV: { baseUrl: 'https://api.example.com' },
}));
jest.mock('@tanstack/react-router', () => ({
  Link: ({ children, to }: PropsWithChildren<{ to: string }>) => (
    <a href={to}>{children}</a>
  ),
}));
jest.mock('@/apis/league/league.api', () => ({
  getLeagues: jest.fn(),
  getLeagueGroup: jest.fn(),
  getMyLeague: jest.fn(),
}));
jest.mock('@/apis/members/members.api', () => ({
  getMyMonthlyReadingRank: jest.fn().mockResolvedValue({ badges: null }),
}));
jest.mock('@/contexts/AuthContext', () => ({ useAuth: jest.fn() }));
jest.mock('@/libs/googleAnalytics/gaEvents', () => ({ trackEvent: jest.fn() }));

const mockLogin = (isLoggedIn: boolean) => {
  jest.mocked(useAuth).mockReturnValue({
    isLoading: false,
    isProfilePending: false,
    isLoggedIn,
    userProfile: isLoggedIn
      ? {
          id: 1,
          email: 'mock@example.com',
          nickname: 'mock-user',
          preferredLocale: 'ko',
        }
      : undefined,
  });
};

const renderContent = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <ThemeProvider theme={theme}>
      <QueryClientProvider client={queryClient}>
        <LeagueRankingContent />
      </QueryClientProvider>
    </ThemeProvider>,
  );
};

const getHeading = (name: string) => screen.findByRole('heading', { name });

beforeEach(() => {
  mockLogin(true);
  jest.mocked(getMyLeague).mockResolvedValue({
    record: MOCK_LEAGUE_RECORD,
    lastResult: null,
  });
  jest.mocked(getLeagues).mockResolvedValue({
    opened: true,
    startDate: '2026-12-28',
    endDate: '2027-01-03',
    daysLeft: 4,
    tiers: LEAGUE_TIERS.map((tier) => ({
      tier,
      groupCount: LEAGUE_GROUP_COUNTS[tier],
    })),
  });
  jest.mocked(getLeagueGroup).mockImplementation(async ({ tier, groupNo }) => ({
    tier,
    groupNo,
    promotionCount: tier === 'DIAMOND' ? 0 : 5,
    demotionCount: tier === 'SPROUT' ? 0 : 5,
    members: getMockLeagueMembers(tier),
  }));
});

describe('LeagueRankingContent', () => {
  it('내 리그가 있어도 다이아몬드 리그부터 보여 준다', async () => {
    renderContent();

    expect(await getHeading('다이아몬드 리그')).not.toBeNull();
    expect(await screen.findByText('책읽는고래')).not.toBeNull();
    expect(getLeagueGroup).toHaveBeenCalledWith({
      tier: 'DIAMOND',
      groupNo: 1,
    });
  });

  it('내 리그 카드를 누르면 내 조의 순위로 바뀐다', async () => {
    renderContent();

    fireEvent.click(
      await screen.findByRole('button', { name: '내 골드 리그 보기' }),
    );

    expect(await getHeading('골드 리그')).not.toBeNull();
    await waitFor(() =>
      expect(getLeagueGroup).toHaveBeenCalledWith({ tier: 'GOLD', groupNo: 2 }),
    );
  });

  it('승급하는 마지막 사람과 강등되는 첫 사람 사이에 선을 긋는다', async () => {
    renderContent();
    fireEvent.click(
      await screen.findByRole('button', { name: '골드 리그 보기' }),
    );

    const promotionLine = await screen.findByText('▲ 여기까지 플래티넘 승급');
    const demotionLine = screen.getByText('▼ 여기부터 실버 강등');
    const isAfter = (node: Element, name: string) =>
      Boolean(
        screen.getByText(name).compareDocumentPosition(node) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      );

    expect(isAfter(promotionLine, '모닝커피')).toBe(true);
    expect(isAfter(promotionLine, 'mock-user')).toBe(false);
    expect(isAfter(demotionLine, '첫구독')).toBe(true);
    expect(isAfter(demotionLine, '뉴스헌터')).toBe(false);
  });

  it('다이아몬드 리그에는 승급 선을 긋지 않는다', async () => {
    renderContent();

    expect(await screen.findByText('▼ 여기부터 오로라 강등')).not.toBeNull();
    expect(screen.queryByText(/승급$/)).toBeNull();
  });

  it('로그인하지 않았으면 내 카드 없이 랭킹 화면 링크만 보여 준다', async () => {
    mockLogin(false);
    renderContent();

    expect(await screen.findByText('리그 전체 보기')).not.toBeNull();
    expect(screen.queryByText('mock-user 님')).toBeNull();
    expect(getMyLeague).not.toHaveBeenCalled();
  });

  it('리그를 불러오지 못해도 메인 화면을 오류로 바꾸지 않고 안내만 보여 준다', async () => {
    jest.mocked(getLeagues).mockRejectedValue(new Error('404'));
    renderContent();

    expect(await screen.findByText('랭킹을 불러오지 못했어요.')).not.toBeNull();
  });
});
