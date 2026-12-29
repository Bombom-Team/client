import { ApiError } from '@bombom/shared/apis';
import { useQuery } from '@tanstack/react-query';
import { useRouterState } from '@tanstack/react-router';
import { useEffect, createContext, useContext, useMemo } from 'react';
import { queries } from '@/apis/queries';
import { useRecapVisibilityCache } from '@/hooks/useRecapVisibilityCache';
import { useAccountLocale } from '@/libs/i18n/useAccountLocale';
import { finishLogin } from '@/libs/posthog/login';
import { useSentryUser } from '@/libs/sentry/useSentryUser';
import type { UserProfile } from '@/types/me';
import type { PropsWithChildren } from 'react';

export interface AuthContextType {
  userProfile: UserProfile | undefined;
  isLoading: boolean;
  // 프로필 조회가 아직 끝나지 않음. 오프라인으로 멈춘 조회(isLoading은 false)도 포함하고, 성공·실패·조회 안 함이면 false다
  isProfilePending: boolean;
  isLoggedIn: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const isSignupPage = pathname === '/signup';

  const {
    data: userProfile,
    isLoading,
    isPending,
    error,
  } = useQuery({
    ...queries.userProfile(),
    enabled: !isSignupPage,
  });

  const isLoggedIn = useMemo(() => Boolean(userProfile), [userProfile]);
  // 회원가입 화면은 조회를 끄므로 isPending이 계속 true다. 조회하지 않는 것이니 대기로 보지 않는다.
  const isProfilePending = !isSignupPage && isPending;

  useEffect(() => {
    if (isSignupPage) finishLogin('signup');
    else if (isLoggedIn) finishLogin('success');
  }, [isSignupPage, isLoggedIn]);
  const isUnauthorized = error instanceof ApiError && error.status === 401;
  useRecapVisibilityCache(isUnauthorized ? null : userProfile?.id);
  useSentryUser(userProfile);
  useAccountLocale({
    userProfile,
    isLoading,
    isLoggedOut: isSignupPage || isUnauthorized,
  });

  return (
    <AuthContext.Provider
      value={{
        userProfile,
        isLoading,
        isProfilePending,
        isLoggedIn,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === null) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
