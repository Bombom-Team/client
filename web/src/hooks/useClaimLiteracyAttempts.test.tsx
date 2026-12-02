import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { useClaimLiteracyAttempts } from './useClaimLiteracyAttempts';
import { postLiteracyQuizClaim } from '@/apis/literacyQuiz/literacyQuiz.api';
import { useAuth } from '@/contexts/AuthContext';
import type { PropsWithChildren } from 'react';

jest.mock('@/apis/literacyQuiz/literacyQuiz.api', () => ({
  postLiteracyQuizClaim: jest.fn(),
}));
jest.mock('@/contexts/AuthContext', () => ({ useAuth: jest.fn() }));

const VISITOR_KEY = 'bombom-literacy-visitor-id';
const CLAIMED_KEY = 'bombom-literacy-claimed';

const mockLoggedIn = (memberId?: number) => {
  jest.mocked(useAuth).mockReturnValue({
    isLoading: false,
    isLoggedIn: memberId !== undefined,
    userProfile:
      memberId === undefined
        ? undefined
        : { id: memberId, email: 'a@bombom.news', nickname: '봄봄' },
  });
};

const renderClaimHook = () => {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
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

  it('claim이 실패하면 조합을 저장하지 않는다', async () => {
    jest.mocked(postLiteracyQuizClaim).mockRejectedValue(new Error('fail'));
    window.localStorage.setItem(VISITOR_KEY, JSON.stringify('visitor-1'));
    mockLoggedIn(7);

    renderClaimHook();

    await waitFor(() => expect(postLiteracyQuizClaim).toHaveBeenCalledTimes(1));
    expect(window.localStorage.getItem(CLAIMED_KEY)).toBeNull();
  });
});
