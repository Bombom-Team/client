import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { useSignupMutation } from './useSignupMutation';
import { postSignup } from '@/apis/auth/auth.api';
import { getCurrentLocale } from '@/libs/i18n/currentLocale';
import type { PropsWithChildren } from 'react';

jest.mock('@bombom/shared/ui-web', () => ({ sendMessageToRN: jest.fn() }));
jest.mock('@tanstack/react-router', () => ({
  useNavigate: () => jest.fn(),
}));
jest.mock('@/apis/auth/auth.api', () => ({ postSignup: jest.fn() }));
jest.mock('@/libs/googleAnalytics/gaEvents', () => ({ trackEvent: jest.fn() }));
jest.mock('@/libs/googleAnalytics/retentionEvents', () => ({
  markSignUpPending: jest.fn(),
}));
jest.mock('@/libs/i18n/currentLocale', () => ({
  getCurrentLocale: jest.fn(),
}));

const VISITOR_KEY = 'bombom-literacy-visitor-id';

const renderSignupMutation = () => {
  const queryClient = new QueryClient();
  const wrapper = ({ children }: PropsWithChildren) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  return renderHook(
    () =>
      useSignupMutation({
        nickname: ' 봄봄 ',
        email: 'a@bombom.news',
        gender: 'NONE',
        birthDate: '2000-01-01',
      }),
    { wrapper },
  );
};

// fetcher가 보내는 것과 같은 방식으로 직렬화한 요청 본문
const getSentBody = () =>
  JSON.parse(JSON.stringify(jest.mocked(postSignup).mock.calls[0]?.[0]));

describe('useSignupMutation', () => {
  beforeEach(() => {
    window.localStorage.clear();
    jest.mocked(postSignup).mockReset();
    jest.mocked(postSignup).mockResolvedValue(undefined as never);
    jest.mocked(getCurrentLocale).mockReturnValue('ko');
  });

  it('문해력 평가 visitorId가 저장돼 있으면 회원가입 요청에 literacyVisitorId를 담는다', async () => {
    window.localStorage.setItem(VISITOR_KEY, JSON.stringify('visitor-1'));
    const { result } = renderSignupMutation();

    act(() => result.current.mutate());

    await waitFor(() => expect(postSignup).toHaveBeenCalledTimes(1));
    expect(getSentBody()).toEqual({
      nickname: '봄봄',
      email: 'a@bombom.news',
      gender: 'NONE',
      birthDate: '2000-01-01',
      literacyVisitorId: 'visitor-1',
      preferredLocale: 'ko',
    });
  });

  it('저장된 visitorId가 없으면 literacyVisitorId를 보내지 않는다', async () => {
    const { result } = renderSignupMutation();

    act(() => result.current.mutate());

    await waitFor(() => expect(postSignup).toHaveBeenCalledTimes(1));
    expect(getSentBody()).not.toHaveProperty('literacyVisitorId');
  });

  it('가입하면 화면에 표시 중인 언어를 preferredLocale로 담는다', async () => {
    jest.mocked(getCurrentLocale).mockReturnValue('en');
    const { result } = renderSignupMutation();

    act(() => result.current.mutate());

    await waitFor(() => expect(postSignup).toHaveBeenCalledTimes(1));
    expect(getSentBody()).toHaveProperty('preferredLocale', 'en');
  });
});
