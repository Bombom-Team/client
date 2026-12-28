import { theme } from '@bombom/shared/theme';
import { ThemeProvider } from '@emotion/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import NewsletterTab from './NewsletterTab';
import { getUserInfo } from '@/apis/members/members.api';
import { getNewsletterRanking } from '@/apis/newsletters/newsletters.api';
import { useAuth } from '@/contexts/AuthContext';
import { getMockNewsletterRanking } from '@/mocks/datas/newsletterRanking';
import { openSubscribeLink } from '@/pages/newsletter-detail/utils';
import type { UserInfo } from '@/types/me';
import type { PropsWithChildren } from 'react';

const mockNavigate = jest.fn();
let mockSearch: Record<string, unknown> = {};

jest.mock('@bombom/shared/env', () => ({
  ENV: { baseUrl: 'https://api.example.com' },
}));
jest.mock('@tanstack/react-router', () => ({
  createLink: () =>
    function MockLink({ children }: PropsWithChildren) {
      return <a href="/newsletters">{children}</a>;
    },
  useNavigate: () => mockNavigate,
  useSearch: () => mockSearch,
}));
jest.mock('@/apis/members/members.api', () => ({ getUserInfo: jest.fn() }));
jest.mock('@/apis/newsletters/newsletters.api', () => ({
  getNewsletterRanking: jest.fn(),
}));
jest.mock('@/contexts/AuthContext', () => ({ useAuth: jest.fn() }));
jest.mock('@/libs/googleAnalytics/gaEvents', () => ({ trackEvent: jest.fn() }));
jest.mock('@/pages/newsletter-detail/utils', () => ({
  openSubscribeLink: jest.fn(),
}));

const mockMember = (birthDate?: string) => {
  const member: UserInfo = {
    id: 1,
    email: 'mock@example.com',
    nickname: 'mock-user',
    preferredLocale: 'ko',
    birthDate,
  };
  jest.mocked(useAuth).mockReturnValue({
    isLoading: false,
    isProfilePending: false,
    isLoggedIn: true,
    userProfile: member,
  });
  jest.mocked(getUserInfo).mockResolvedValue(member);
};

const mockGuest = () => {
  jest.mocked(useAuth).mockReturnValue({
    isLoading: false,
    isProfilePending: false,
    isLoggedIn: false,
    userProfile: undefined,
  });
};

const renderNewsletterTab = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <ThemeProvider theme={theme}>
      <QueryClientProvider client={queryClient}>
        <NewsletterTab />
      </QueryClientProvider>
    </ThemeProvider>,
  );
};

const getRequestedAgeGroups = () =>
  jest
    .mocked(getNewsletterRanking)
    .mock.calls.map(([{ ageGroup }]) => ageGroup);

beforeEach(() => {
  mockSearch = {};
  jest
    .mocked(getNewsletterRanking)
    .mockImplementation(async ({ sort, ageGroup }) =>
      getMockNewsletterRanking({ sort, ageGroup }),
    );
});

describe('NewsletterTab', () => {
  it('로그인하지 않아도 전체 순위를 보여 준다', async () => {
    mockGuest();
    renderNewsletterTab();

    expect(await screen.findByText('뉴닉')).not.toBeNull();
    expect(getRequestedAgeGroups()).toEqual(['ALL']);
  });

  it('로그인하지 않고 연령대를 누르면 순위를 조회하지 않고 로그인을 안내한다', async () => {
    mockGuest();
    renderNewsletterTab();
    await screen.findByText('뉴닉');

    fireEvent.click(screen.getByRole('button', { name: /^20대/ }));

    expect(
      await screen.findByText('로그인하면 연령별 순위를 볼 수 있어요'),
    ).not.toBeNull();
    expect(getRequestedAgeGroups()).toEqual(['ALL']);
  });

  it('생년월일이 없는 회원이 연령대를 누르면 생년월일 등록 화면으로 보낸다', async () => {
    mockMember();
    renderNewsletterTab();
    await waitFor(() => expect(getUserInfo).toHaveBeenCalled());
    await screen.findByText('뉴닉');

    fireEvent.click(await screen.findByRole('button', { name: /^30대/ }));
    fireEvent.click(
      await screen.findByRole('button', { name: '생년월일 등록하기' }),
    );

    expect(mockNavigate).toHaveBeenCalledWith({ to: '/my/profile' });
  });

  it('볼 수 없는 회원이 연령별 주소로 들어와도 전체 순위를 조회한다', async () => {
    mockSearch = { age: 'AGE20S' };
    mockMember();
    renderNewsletterTab();

    await screen.findByText('뉴닉');
    expect(getRequestedAgeGroups()).toEqual(['ALL']);
  });

  it('생년월일을 등록한 회원은 주소에 남은 연령대의 순위를 바로 본다', async () => {
    mockSearch = { age: 'AGE20S', sort: 'read-rate' };
    mockMember('1998-03-02');
    renderNewsletterTab();

    expect(
      await screen.findByText('20대 회원만 따로 받은 글을 많이 읽는 순서예요'),
    ).not.toBeNull();
    await waitFor(() =>
      expect(getNewsletterRanking).toHaveBeenCalledWith(
        expect.objectContaining({ sort: 'READ_RATE', ageGroup: 'AGE20S' }),
      ),
    );
    expect(getRequestedAgeGroups()).toEqual(['AGE20S']);
  });

  it('구독을 누르면 발행사 구독 페이지를 열고, 이미 구독 중이면 누를 수 없다', async () => {
    mockMember('1998-03-02');
    renderNewsletterTab();
    await screen.findByText('어피티');

    fireEvent.click(screen.getByRole('button', { name: '어피티 구독하기' }));

    expect(openSubscribeLink).toHaveBeenCalledTimes(1);
    expect(
      screen
        .getByRole('button', { name: '뉴닉 구독 중' })
        .hasAttribute('disabled'),
    ).toBe(true);
  });

  it('로그인하지 않고 구독을 누르면 로그인 화면으로 보낸다', async () => {
    mockGuest();
    renderNewsletterTab();
    await screen.findByText('어피티');

    fireEvent.click(screen.getByRole('button', { name: '어피티 구독하기' }));

    expect(openSubscribeLink).not.toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith(
      expect.objectContaining({ to: '/login' }),
    );
  });
});
