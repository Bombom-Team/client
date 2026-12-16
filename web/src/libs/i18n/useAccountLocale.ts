import i18n from 'i18next';
import { useEffect } from 'react';
import { accountLocaleStorage } from './accountLocaleStorage';
import { getDeviceLocale } from './deviceLocale';
import { DEFAULT_LOCALE } from './locale';
import { ENV } from '@/apis/env';
import type { GetUserProfileResponse } from '@/apis/members/members.api';

interface UseAccountLocaleParams {
  userProfile?: GetUserProfileResponse;
  isLoading: boolean;
  isLoggedOut?: boolean;
}

// 로그인하면 기기·브라우저 언어 대신 계정에 저장된 언어로 표시한다
// 계정 언어가 없으면(백엔드 배포 전 포함) 기존 회원처럼 한국어로 표시한다
export const useAccountLocale = ({
  userProfile,
  isLoading,
  isLoggedOut = false,
}: UseAccountLocaleParams) => {
  const isLoggedIn = Boolean(userProfile);
  const accountLocale = userProfile?.preferredLocale ?? DEFAULT_LOCALE;

  useEffect(() => {
    if (ENV.enableI18n !== 'true' || isLoading) return;

    if (!isLoggedIn) {
      if (!isLoggedOut) return;
      // 로그아웃 버튼 없이 세션이 끝나면 지난 계정 언어가 남는다. 비로그인은 기기 언어로 표시한다
      if (accountLocaleStorage.get() === undefined) return;

      accountLocaleStorage.remove();
      i18n.changeLanguage(getDeviceLocale());
      return;
    }

    // 다음 시작 때 프로필 응답 전에도 계정 언어로 그리도록 저장한다
    accountLocaleStorage.set(accountLocale);
    if (i18n.language === accountLocale) return;

    i18n.changeLanguage(accountLocale);
  }, [isLoading, isLoggedIn, isLoggedOut, accountLocale]);
};
