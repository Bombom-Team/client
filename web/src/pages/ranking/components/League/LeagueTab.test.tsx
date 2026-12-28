import { theme } from '@bombom/shared/theme';
import { ThemeProvider } from '@emotion/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import LeagueTab from './LeagueTab';
import { playLeaguePromotion } from '../../utils/leaguePromotionScene';
import {
  getLeagueGroup,
  getLeagues,
  getMyLeague,
  postLeagueLastResultCheck,
} from '@/apis/league/league.api';
import { LEAGUE_TIERS } from '@/constants/league';
import { useAuth } from '@/contexts/AuthContext';
import {
  getMockLeagueMembers,
  LEAGUE_GROUP_COUNTS,
  MOCK_LEAGUE_LAST_RESULTS,
  MOCK_LEAGUE_RECORD,
} from '@/mocks/datas/league';
import type { GetMyLeagueResponse } from '@/apis/league/league.api';

const mockNavigate = jest.fn();

jest.mock('@bombom/shared/env', () => ({
  ENV: { baseUrl: 'https://api.example.com' },
}));
jest.mock('@tanstack/react-router', () => ({
  useNavigate: () => mockNavigate,
}));
jest.mock('@/apis/league/league.api', () => ({
  getLeagues: jest.fn(),
  getLeagueGroup: jest.fn(),
  getMyLeague: jest.fn(),
  postLeagueLastResultCheck: jest.fn(),
}));
jest.mock('@/apis/bomi/bomi.api', () => ({
  getBomiItems: jest.fn().mockResolvedValue([]),
}));
jest.mock('@/contexts/AuthContext', () => ({ useAuth: jest.fn() }));
jest.mock('@/libs/googleAnalytics/gaEvents', () => ({ trackEvent: jest.fn() }));
jest.mock('../../utils/leaguePromotionScene', () => ({
  playLeaguePromotion: jest.fn(),
}));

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

const mockMyLeague = (myLeague: Partial<GetMyLeagueResponse>) => {
  jest.mocked(getMyLeague).mockResolvedValue({
    record: MOCK_LEAGUE_RECORD,
    lastResult: null,
    ...myLeague,
  });
};

const createQueryClient = () =>
  new QueryClient({ defaultOptions: { queries: { retry: false } } });

const renderLeagueTab = (queryClient = createQueryClient()) =>
  render(
    <ThemeProvider theme={theme}>
      <QueryClientProvider client={queryClient}>
        <LeagueTab />
      </QueryClientProvider>
    </ThemeProvider>,
  );

const getHeading = (name: string) => screen.findByRole('heading', { name });

beforeEach(() => {
  mockLogin(true);
  mockMyLeague({});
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
    promotionCount: 5,
    demotionCount: 5,
    members: getMockLeagueMembers(tier),
  }));
  jest.mocked(postLeagueLastResultCheck).mockResolvedValue(undefined as never);
  jest.mocked(playLeaguePromotion).mockResolvedValue(undefined);
});

describe('LeagueTab', () => {
  it('내 리그가 있으면 내 조와 이번 주 기록부터 보여 준다', async () => {
    renderLeagueTab();

    expect(await getHeading('골드 리그 · 2조')).not.toBeNull();
    expect(screen.getByText('4일 남음')).not.toBeNull();
    expect(screen.getByRole('heading', { name: '이번 주 내 기록' })).not.toBe(
      null,
    );
    expect(screen.getByText('지난주까지 3주 연속 달성')).not.toBeNull();
    expect(screen.getByText('+30 XP')).not.toBeNull();
    await screen.findByText('mock-user');
    expect(getLeagueGroup).toHaveBeenCalledWith({ tier: 'GOLD', groupNo: 2 });
  });

  it.each([
    {
      readDays: ['MONDAY', 'TUESDAY'] as const,
      message: '이번 주 3일을 채우면 다음 주에',
    },
    {
      readDays: ['MONDAY', 'TUESDAY', 'WEDNESDAY'] as const,
      message: '이번 주 3일을 채워서 다음 주에',
    },
  ])(
    '연속 달성 보너스가 없고 $readDays.length일 읽었으면 다음 주에 받을 보너스를 알려 준다',
    async ({ readDays, message }) => {
      mockMyLeague({
        record: {
          ...MOCK_LEAGUE_RECORD,
          readDays: [...readDays],
          keepWeeks: 0,
          keepBonus: 0,
        },
      });
      renderLeagueTab();

      expect(await screen.findByText(message)).not.toBeNull();
      expect(screen.getByText('+10 XP')).not.toBeNull();
    },
  );

  it('다른 단계를 누르면 그 단계의 1조를 보여 주고 내 기록은 숨긴다', async () => {
    renderLeagueTab();
    await getHeading('골드 리그 · 2조');

    fireEvent.click(screen.getByRole('button', { name: '실버 리그 보기' }));

    expect(await getHeading('실버 리그')).not.toBeNull();
    expect(
      screen.queryByRole('heading', { name: '이번 주 내 기록' }),
    ).toBeNull();
    await waitFor(() =>
      expect(getLeagueGroup).toHaveBeenCalledWith({
        tier: 'SILVER',
        groupNo: 1,
      }),
    );
  });

  it('조가 여럿인 단계에서 조를 고르면 그 조를 조회한다', async () => {
    renderLeagueTab();
    await getHeading('골드 리그 · 2조');
    fireEvent.click(screen.getByRole('button', { name: '실버 리그 보기' }));

    fireEvent.change(await screen.findByRole('combobox'), {
      target: { value: '3' },
    });

    await waitFor(() =>
      expect(getLeagueGroup).toHaveBeenCalledWith({
        tier: 'SILVER',
        groupNo: 3,
      }),
    );
  });

  it('조가 하나뿐인 단계에는 조 선택을 두지 않는다', async () => {
    renderLeagueTab();
    await getHeading('골드 리그 · 2조');

    fireEvent.click(
      screen.getByRole('button', { name: '다이아몬드 리그 보기' }),
    );

    await getHeading('다이아몬드 리그');
    expect(screen.queryByRole('combobox')).toBeNull();
  });

  it('내 단계를 다시 누르면 1조가 아니라 내 조로 돌아온다', async () => {
    renderLeagueTab();
    await getHeading('골드 리그 · 2조');
    fireEvent.click(screen.getByRole('button', { name: '실버 리그 보기' }));
    await getHeading('실버 리그');

    fireEvent.click(screen.getByRole('button', { name: '골드 리그 보기' }));

    expect(await getHeading('골드 리그 · 2조')).not.toBeNull();
    expect(getLeagueGroup).not.toHaveBeenCalledWith({
      tier: 'GOLD',
      groupNo: 1,
    });
  });

  it('로그인하지 않았으면 다이아몬드 리그와 로그인 안내를 보여 주고 내 기록은 조회하지 않는다', async () => {
    mockLogin(false);
    renderLeagueTab();

    expect(await getHeading('다이아몬드 리그')).not.toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '로그인하기' }));

    expect(getMyLeague).not.toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith(
      expect.objectContaining({ to: '/login' }),
    );
  });

  it('아직 이번 주 리그에 없으면 들어가는 방법을 알려 준다', async () => {
    mockMyLeague({ record: null });
    renderLeagueTab();

    expect(await getHeading('다이아몬드 리그')).not.toBeNull();
    expect(
      screen.getByText('뉴스레터를 1개 읽으면 새싹 리그에 들어가요.'),
    ).not.toBeNull();
    expect(screen.queryByRole('button', { name: '내 리그 보기' })).toBeNull();
  });

  it('첫 주가 열리기 전이면 시작하는 날을 알려 준다', async () => {
    jest.mocked(getLeagues).mockResolvedValue({
      opened: false,
      startDate: '2026-12-28',
      endDate: '2027-01-03',
      daysLeft: 0,
      tiers: [],
    });
    renderLeagueTab();

    expect(await screen.findByText(/12월 28일부터 20명씩/)).not.toBeNull();
    expect(getLeagueGroup).not.toHaveBeenCalled();
  });

  it('승급했으면 연출을 재생하고, 닫으면 확인을 한 번 보낸 뒤 다시 열지 않는다', async () => {
    mockMyLeague({ lastResult: MOCK_LEAGUE_LAST_RESULTS.PROMOTED });
    renderLeagueTab();

    await screen.findByRole('dialog');
    await waitFor(() =>
      expect(playLeaguePromotion).toHaveBeenCalledWith(
        expect.objectContaining({ fromTier: 'GOLD', toTier: 'PLATINUM' }),
      ),
    );
    fireEvent.click(screen.getByText('계속하기'));

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(postLeagueLastResultCheck).toHaveBeenCalledTimes(1);
  });

  it('결과를 닫고 다른 탭에 다녀와도 결과를 다시 열지 않는다', async () => {
    const queryClient = createQueryClient();
    mockMyLeague({ lastResult: MOCK_LEAGUE_LAST_RESULTS.STAYED });
    const { unmount } = renderLeagueTab(queryClient);
    fireEvent.click(await screen.findByRole('button', { name: '확인' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    unmount();

    // 새로 조회한 값이 오기 전에는 캐시에 남은 값으로 그린다.
    jest.mocked(getMyLeague).mockReturnValue(new Promise(() => {}));
    renderLeagueTab(queryClient);

    expect(await getHeading('골드 리그 · 2조')).not.toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('연출을 재생할 수 없는 기기면 결과만 바로 보여 준다', async () => {
    jest
      .mocked(playLeaguePromotion)
      .mockRejectedValue(new Error('WebGL unsupported'));
    mockMyLeague({ lastResult: MOCK_LEAGUE_LAST_RESULTS.PROMOTED });
    renderLeagueTab();

    expect(
      await screen.findByRole('button', { name: '계속하기' }),
    ).not.toBeNull();
    expect(
      screen.getByRole('heading', { name: '플래티넘 리그' }),
    ).not.toBeNull();
    expect(screen.getByText('골드 2조 3위 · 420 XP')).not.toBeNull();
  });

  it('오로라로 승급하면 서버 값이 아니라 오로라의 이름을 보여 준다', async () => {
    mockMyLeague({
      lastResult: {
        ...MOCK_LEAGUE_LAST_RESULTS.PROMOTED,
        tier: 'RUBY',
        nextTier: 'VIBRANIUM',
      },
    });
    renderLeagueTab();

    const dialog = await screen.findByRole('dialog');

    expect(within(dialog).getByText('오로라 리그')).not.toBeNull();
    expect(within(dialog).getByText('Aurora')).not.toBeNull();
    expect(dialog.textContent).not.toMatch(/vibranium/i);
  });

  it('연출 준비가 오래 걸리면 결과만 바로 보여 주고 늦게 시작하지 않게 취소한다', async () => {
    jest.useFakeTimers({ doNotFake: ['queueMicrotask'] });
    jest.mocked(playLeaguePromotion).mockReturnValue(new Promise(() => {}));
    mockMyLeague({ lastResult: MOCK_LEAGUE_LAST_RESULTS.PROMOTED });
    renderLeagueTab();
    await waitFor(() => expect(playLeaguePromotion).toHaveBeenCalled());
    const signal = jest.mocked(playLeaguePromotion).mock.calls[0]?.[0].signal;
    expect(signal?.aborted).toBe(false);

    act(() => {
      jest.advanceTimersByTime(4000);
    });
    jest.useRealTimers();

    expect(
      await screen.findByRole('button', { name: '계속하기' }),
    ).not.toBeNull();
    expect(signal?.aborted).toBe(true);
  });

  it('다른 안내가 뒤늦게 열려도 닫힌 뒤에 지난주 결과를 보여 준다', async () => {
    const otherDialog = document.createElement('div');
    otherDialog.setAttribute('role', 'dialog');
    otherDialog.setAttribute('aria-modal', 'true');
    mockMyLeague({ lastResult: MOCK_LEAGUE_LAST_RESULTS.STAYED });
    renderLeagueTab();
    await getHeading('골드 리그 · 2조');
    document.body.appendChild(otherDialog);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 700));
    });
    expect(screen.queryByText('이번 주도 골드 리그예요')).toBeNull();

    otherDialog.remove();

    expect(await screen.findByText('이번 주도 골드 리그예요')).not.toBeNull();
    expect(postLeagueLastResultCheck).not.toHaveBeenCalled();
  });

  it('결과 화면은 바깥을 눌러도 닫히지 않는다', async () => {
    mockMyLeague({ lastResult: MOCK_LEAGUE_LAST_RESULTS.STAYED });
    renderLeagueTab();
    await screen.findByText('이번 주도 골드 리그예요');

    fireEvent.mouseDown(document.body);
    fireEvent.click(document.body);

    expect(screen.queryByText('이번 주도 골드 리그예요')).not.toBeNull();
    expect(postLeagueLastResultCheck).not.toHaveBeenCalled();
  });

  it('강등됐으면 연출 없이 새로 시작하는 리그를 알린다', async () => {
    mockMyLeague({ lastResult: MOCK_LEAGUE_LAST_RESULTS.DEMOTED });
    renderLeagueTab();

    expect(
      await screen.findByText('이번 주는 실버 리그에서 시작해요'),
    ).not.toBeNull();
    expect(playLeaguePromotion).not.toHaveBeenCalled();
  });
});
