import { renderHook } from '@testing-library/react';
import i18n from 'i18next';
import { accountLocaleStorage } from './accountLocaleStorage';
import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from './locale';
import { DEFAULT_NAMESPACE, RESOURCES } from './resources';
import { useAccountLocale } from './useAccountLocale';
import { ENV } from '@/apis/env';
import type { GetUserProfileResponse } from '@/apis/members/members.api';

jest.mock('@/apis/env', () => ({ ENV: { enableI18n: 'true' } }));

const PROFILE: GetUserProfileResponse = {
  id: 1,
  email: 'a@bombom.news',
  nickname: '봄봄',
  preferredLocale: 'ko',
};

// 운영 서버에 회원 언어가 배포되기 전에는 응답에 preferredLocale이 없다
const PROFILE_WITHOUT_LOCALE = {
  id: 1,
  email: 'a@bombom.news',
  nickname: '봄봄',
} as GetUserProfileResponse;

const mutableEnv = ENV as { enableI18n: string };

describe('useAccountLocale', () => {
  beforeEach(async () => {
    window.localStorage.clear();
    mutableEnv.enableI18n = 'true';
    await i18n.init({
      resources: RESOURCES,
      lng: 'en',
      fallbackLng: DEFAULT_LOCALE,
      supportedLngs: SUPPORTED_LOCALES,
      ns: [DEFAULT_NAMESPACE],
      defaultNS: DEFAULT_NAMESPACE,
      initAsync: false,
    });
    await i18n.changeLanguage('en');
  });

  it('로그인하면 계정에 저장된 언어로 바꾼다', () => {
    i18n.changeLanguage('ko');

    renderHook(() => useAccountLocale({ ...PROFILE, preferredLocale: 'en' }));

    expect(i18n.language).toBe('en');
  });

  it('계정에 저장된 언어가 없으면 한국어로 바꾼다', () => {
    renderHook(() => useAccountLocale(PROFILE_WITHOUT_LOCALE));

    expect(i18n.language).toBe('ko');
  });

  it('계정에 저장된 언어가 지원하지 않는 값이면 한국어로 바꾼다', () => {
    const profile = {
      ...PROFILE,
      preferredLocale: 'ja',
    } as unknown as GetUserProfileResponse;

    renderHook(() => useAccountLocale(profile));

    expect(i18n.language).toBe('ko');
  });

  it('로그인하면 다음 시작 때 먼저 쓰도록 계정 언어를 저장한다', () => {
    renderHook(() => useAccountLocale({ ...PROFILE, preferredLocale: 'en' }));

    expect(accountLocaleStorage.get()).toBe('en');
  });

  it('로그인하지 않았으면 언어를 바꾸지 않는다', () => {
    renderHook(() => useAccountLocale(undefined));

    expect(i18n.language).toBe('en');
    expect(accountLocaleStorage.get()).toBeUndefined();
  });

  it('ENABLE_I18N이 꺼져 있으면 언어를 바꾸지 않는다', () => {
    mutableEnv.enableI18n = 'undefined';

    renderHook(() => useAccountLocale(PROFILE));

    expect(i18n.language).toBe('en');
  });
});
