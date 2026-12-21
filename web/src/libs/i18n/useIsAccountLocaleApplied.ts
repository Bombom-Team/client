import { DEFAULT_LOCALE } from './locale';
import { useLocale } from './useLocale';
import { ENV } from '@/apis/env';
import { useAuth } from '@/contexts/AuthContext';

// 로그인 회원은 프로필 응답 뒤에 계정 언어로 바뀐다
// 표시 중인 언어로 다른 화면에 보내기 전에, 계정 언어가 적용됐는지 확인한다
export const useIsAccountLocaleApplied = () => {
  const locale = useLocale();
  const { isLoading, userProfile } = useAuth();

  if (ENV.enableI18n !== 'true') return true;
  if (isLoading) return false;
  if (!userProfile) return true;

  return (userProfile.preferredLocale ?? DEFAULT_LOCALE) === locale;
};
