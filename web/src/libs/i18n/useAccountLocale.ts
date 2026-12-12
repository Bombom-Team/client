import i18n from 'i18next';
import { useEffect } from 'react';
import { accountLocaleStorage } from './accountLocaleStorage';
import { DEFAULT_LOCALE } from './locale';
import { ENV } from '@/apis/env';
import type { GetUserProfileResponse } from '@/apis/members/members.api';

// 로그인하면 기기·브라우저 언어 대신 계정에 저장된 언어로 표시한다
// 계정 언어가 없으면(백엔드 배포 전 포함) 기존 회원처럼 한국어로 표시한다
export const useAccountLocale = (userProfile?: GetUserProfileResponse) => {
  const isLoggedIn = Boolean(userProfile);
  const accountLocale = userProfile?.preferredLocale ?? DEFAULT_LOCALE;

  useEffect(() => {
    if (ENV.enableI18n !== 'true' || !isLoggedIn) return;

    // 다음 시작 때 프로필 응답 전에도 계정 언어로 그리도록 저장한다
    accountLocaleStorage.set(accountLocale);
    if (i18n.language === accountLocale) return;

    i18n.changeLanguage(accountLocale);
  }, [isLoggedIn, accountLocale]);
};
