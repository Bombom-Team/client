import { useQuery } from '@tanstack/react-query';
import { queries } from '@/apis/queries';
import { useAuth } from '@/contexts/AuthContext';

export type NewsletterAgeAccess =
  | 'loading'
  | 'login-required'
  | 'birth-date-required'
  | 'allowed';

// 연령별 순위는 로그인하고 생년월일을 등록한 회원만 볼 수 있다.
export const useNewsletterAgeAccess = (): NewsletterAgeAccess => {
  const { isLoading: isAuthLoading, isLoggedIn } = useAuth();
  const { data: member, isPending: isMemberPending } = useQuery({
    ...queries.me(),
    enabled: isLoggedIn,
  });

  if (isAuthLoading) return 'loading';
  if (!isLoggedIn) return 'login-required';
  if (isMemberPending) return 'loading';
  return member?.birthDate ? 'allowed' : 'birth-date-required';
};
