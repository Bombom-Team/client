import { ApiError } from '@bombom/shared/apis';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { useClaimLiteracyAttempts } from './useClaimLiteracyAttempts';
import { postLiteracyQuizClaim } from '@/apis/literacyQuiz/literacyQuiz.api';
import { useAuth } from '@/contexts/AuthContext';
import type { PropsWithChildren } from 'react';

jest.mock('@bombom/shared/env', () => ({
  ENV: { baseUrl: 'https://api.example.com' },
}));
jest.mock('@/apis/literacyQuiz/literacyQuiz.api', () => ({
  postLiteracyQuizClaim: jest.fn(),
}));
jest.mock('@/contexts/AuthContext', () => ({ useAuth: jest.fn() }));

const VISITOR_KEY = 'bombom-literacy-visitor-id';
const CLAIMED_KEY = 'bombom-literacy-claimed';

const mockLoggedIn = (memberId?: number) => {
  jest.mocked(useAuth).mockReturnValue({
    isLoading: false,
    isProfilePending: false,
    isLoggedIn: memberId !== undefined,
    userProfile:
      memberId === undefined
        ? undefined
        : {
            id: memberId,
            email: 'a@bombom.news',
            nickname: '봄봄',
            preferredLocale: 'ko',
          },
  });
};

const renderClaimHook = () => {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retryDelay: 0 } },
  });
  const wrapper = ({ children }: PropsWithChildren) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  return renderHook(() => useClaimLiteracyAttempts(), { wrapper });
};

describe('useClaimLiteracyAttempts', () => {
  beforeEach(() => {
    window.localStorage.clear();
    jest.mocked(postLiteracyQuizClaim).mockReset();
    jest.mocked(postLiteracyQuizClaim).mockResolvedValue(undefined);
  });

  it('로그인 상태이고 visitorId가 저장돼 있으면 claim을 한 번 보내고 조합을 저장한다', async () => {
    window.localStorage.setItem(VISITOR_KEY, JSON.stringify('visitor-1'));
    mockLoggedIn(7);

    renderClaimHook();

    await waitFor(() =>
      expect(window.localStorage.getItem(CLAIMED_KEY)).toBe(
        JSON.stringify('7:visitor-1'),
      ),
    );
    expect(postLiteracyQuizClaim).toHaveBeenCalledTimes(1);
    expect(jest.mocked(postLiteracyQuizClaim).mock.calls[0]?.[0]).toEqual({
      visitorId: 'visitor-1',
    });
  });

  it('이미 같은 회원과 visitorId 조합으로 연결했으면 다시 보내지 않는다', () => {
    window.localStorage.setItem(VISITOR_KEY, JSON.stringify('visitor-1'));
    window.localStorage.setItem(CLAIMED_KEY, JSON.stringify('7:visitor-1'));
    mockLoggedIn(7);

    renderClaimHook();

    expect(postLiteracyQuizClaim).not.toHaveBeenCalled();
  });

  it('다른 회원으로 로그인하면 같은 visitorId라도 다시 보낸다', async () => {
    window.localStorage.setItem(VISITOR_KEY, JSON.stringify('visitor-1'));
    window.localStorage.setItem(CLAIMED_KEY, JSON.stringify('7:visitor-1'));
    mockLoggedIn(8);

    renderClaimHook();

    await waitFor(() => expect(postLiteracyQuizClaim).toHaveBeenCalledTimes(1));
  });

  it('로그인하지 않았으면 보내지 않는다', () => {
    window.localStorage.setItem(VISITOR_KEY, JSON.stringify('visitor-1'));
    mockLoggedIn();

    renderClaimHook();

    expect(postLiteracyQuizClaim).not.toHaveBeenCalled();
  });

  it('저장된 visitorId가 없으면 보내지 않는다', () => {
    mockLoggedIn(7);

    renderClaimHook();

    expect(postLiteracyQuizClaim).not.toHaveBeenCalled();
  });

  it('인증·검증 오류(4xx)로 실패하면 다시 보내지 않고 조합도 저장하지 않는다', async () => {
    jest
      .mocked(postLiteracyQuizClaim)
      .mockRejectedValue(new ApiError(400, 'bad request'));
    window.localStorage.setItem(VISITOR_KEY, JSON.stringify('visitor-1'));
    mockLoggedIn(7);

    renderClaimHook();

    await waitFor(() => expect(postLiteracyQuizClaim).toHaveBeenCalledTimes(1));
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(postLiteracyQuizClaim).toHaveBeenCalledTimes(1);
    expect(window.localStorage.getItem(CLAIMED_KEY)).toBeNull();
  });

  it('네트워크·서버 오류로 실패하면 다시 보내고, 성공하면 조합을 저장한다', async () => {
    jest
      .mocked(postLiteracyQuizClaim)
      .mockRejectedValueOnce(new Error('network'))
      .mockRejectedValueOnce(new ApiError(503, 'unavailable'))
      .mockResolvedValue(undefined);
    window.localStorage.setItem(VISITOR_KEY, JSON.stringify('visitor-1'));
    mockLoggedIn(7);

    renderClaimHook();

    await waitFor(() =>
      expect(window.localStorage.getItem(CLAIMED_KEY)).toBe(
        JSON.stringify('7:visitor-1'),
      ),
    );
    expect(postLiteracyQuizClaim).toHaveBeenCalledTimes(3);
  });

  it('서버 오류가 계속되면 두 번까지만 다시 보내고 조합을 저장하지 않는다', async () => {
    jest
      .mocked(postLiteracyQuizClaim)
      .mockRejectedValue(new ApiError(500, 'server error'));
    window.localStorage.setItem(VISITOR_KEY, JSON.stringify('visitor-1'));
    mockLoggedIn(7);

    renderClaimHook();

    await waitFor(() => expect(postLiteracyQuizClaim).toHaveBeenCalledTimes(3));
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(postLiteracyQuizClaim).toHaveBeenCalledTimes(3);
    expect(window.localStorage.getItem(CLAIMED_KEY)).toBeNull();
  });
});
