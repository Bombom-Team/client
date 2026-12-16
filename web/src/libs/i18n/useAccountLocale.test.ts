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

    renderHook(() =>
      useAccountLocale({
        userProfile: { ...PROFILE, preferredLocale: 'en' },
        isLoading: false,
      }),
    );

    expect(i18n.language).toBe('en');
  });

  it('계정에 저장된 언어가 없으면 한국어로 바꾼다', () => {
    renderHook(() =>
      useAccountLocale({
        userProfile: PROFILE_WITHOUT_LOCALE,
        isLoading: false,
      }),
    );

    expect(i18n.language).toBe('ko');
  });

  it('계정에 저장된 언어가 지원하지 않는 값이면 한국어로 바꾼다', () => {
    const profile = {
      ...PROFILE,
      preferredLocale: 'ja',
    } as unknown as GetUserProfileResponse;

    renderHook(() =>
      useAccountLocale({ userProfile: profile, isLoading: false }),
    );

    expect(i18n.language).toBe('ko');
  });

  it('로그인하면 다음 시작 때 먼저 쓰도록 계정 언어를 저장한다', () => {
    renderHook(() =>
      useAccountLocale({
        userProfile: { ...PROFILE, preferredLocale: 'en' },
        isLoading: false,
      }),
    );

    expect(accountLocaleStorage.get()).toBe('en');
  });

  it('로그인하지 않았고 저장된 계정 언어가 없으면 언어를 바꾸지 않는다', () => {
    renderHook(() =>
      useAccountLocale({ userProfile: undefined, isLoading: false }),
    );

    expect(i18n.language).toBe('en');
    expect(accountLocaleStorage.get()).toBeUndefined();
  });

  it('로그인하지 않았는데 지난 계정 언어가 남아 있으면 지우고 기기 언어로 바꾼다', () => {
    accountLocaleStorage.set('ko');
    i18n.changeLanguage('ko');

    renderHook(() =>
      useAccountLocale({
        userProfile: undefined,
        isLoading: false,
        isLoggedOut: true,
      }),
    );

    expect(accountLocaleStorage.get()).toBeUndefined();
    expect(i18n.language).toBe('en');
  });

  it('캐시된 프로필이 있어도 로그아웃이 확인되면 기기 언어를 사용한다', () => {
    accountLocaleStorage.set('ko');
    i18n.changeLanguage('ko');

    renderHook(() =>
      useAccountLocale({
        userProfile: PROFILE,
        isLoading: false,
        isLoggedOut: true,
      }),
    );

    expect(accountLocaleStorage.get()).toBeUndefined();
    expect(i18n.language).toBe('en');
  });

  it('저장된 계정 언어가 없어도 로그아웃이 확인되면 기기 언어로 바꾼다', () => {
    i18n.changeLanguage('ko');

    renderHook(() =>
      useAccountLocale({
        userProfile: PROFILE,
        isLoading: false,
        isLoggedOut: true,
      }),
    );

    expect(i18n.language).toBe('en');
  });

  it('프로필 조회가 실패해 로그인 여부를 알 수 없으면 계정 언어를 유지한다', () => {
    accountLocaleStorage.set('ko');
    i18n.changeLanguage('ko');

    renderHook(() =>
      useAccountLocale({ userProfile: undefined, isLoading: false }),
    );

    expect(accountLocaleStorage.get()).toBe('ko');
    expect(i18n.language).toBe('ko');
  });

  it('로그인 여부를 확인하는 중이면 저장된 계정 언어를 지우지 않는다', () => {
    accountLocaleStorage.set('ko');
    i18n.changeLanguage('ko');

    renderHook(() =>
      useAccountLocale({ userProfile: undefined, isLoading: true }),
    );

    expect(accountLocaleStorage.get()).toBe('ko');
    expect(i18n.language).toBe('ko');
  });

  it('ENABLE_I18N이 꺼져 있으면 언어를 바꾸지 않는다', () => {
    mutableEnv.enableI18n = 'undefined';

    renderHook(() =>
      useAccountLocale({ userProfile: PROFILE, isLoading: false }),
    );

    expect(i18n.language).toBe('en');
  });
});
