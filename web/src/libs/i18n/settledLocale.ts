import { getCurrentLocale } from './currentLocale';
import { DEFAULT_LOCALE } from './locale';
import { ENV } from '@/apis/env';
import { queries } from '@/apis/queries';
import type { Locale } from './locale';
import type { QueryClient } from '@tanstack/react-query';

// 라우트 beforeLoad처럼 계정 언어가 적용되기 전에 실행되는 곳에서 최종 표시 언어를 구한다
// 로그인 회원은 계정 언어, 비로그인이면 표시 중인 언어다
export const fetchSettledLocale = async (
  queryClient: QueryClient,
): Promise<Locale> => {
  const currentLocale = getCurrentLocale();
  if (ENV.enableI18n !== 'true') return currentLocale;

  try {
    const userProfile = await queryClient.ensureQueryData(
      queries.userProfile(),
    );

    return userProfile.preferredLocale ?? DEFAULT_LOCALE;
  } catch {
    return currentLocale;
  }
};
