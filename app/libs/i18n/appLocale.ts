import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { useSyncExternalStore } from 'react';

import { ASYNC_STORAGE_KEY } from '@/constants/asyncStorage';

export type AppLocale = 'ko' | 'en';

export const isAppLocale = (value: unknown): value is AppLocale =>
  value === 'ko' || value === 'en';

// 웹과 같은 규칙: 기기 언어 중 처음 지원하는 언어, 없으면 영어
const getDeviceLocale = (): AppLocale =>
  getLocales()
    .map(({ languageCode }) => languageCode)
    .find(isAppLocale) ?? 'en';

// 웹이 언어를 알려주기 전(첫 실행, 웹을 불러오기 전 화면)에는 지난번 웹 언어, 없으면 기기 언어를 쓴다
let currentLocale: AppLocale = getDeviceLocale();
let hasWebLocale = false;
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const applyLocale = (locale: AppLocale) => {
  if (locale === currentLocale) return;
  currentLocale = locale;
  listeners.forEach((listener) => listener());
};

export const getAppLocale = () => currentLocale;

// 웹은 로그인 회원이면 계정 언어, 비로그인이면 기기 언어를 표시한다. 앱 화면도 그 언어를 따른다
export const setAppLocale = async (locale: AppLocale) => {
  hasWebLocale = true;
  applyLocale(locale);
  try {
    await AsyncStorage.setItem(ASYNC_STORAGE_KEY.locale, locale);
  } catch (error) {
    console.error('앱 언어 저장에 실패했습니다.', error);
  }
};

export const loadAppLocale = async () => {
  try {
    const storedLocale = await AsyncStorage.getItem(ASYNC_STORAGE_KEY.locale);
    if (!hasWebLocale && isAppLocale(storedLocale)) applyLocale(storedLocale);
  } catch (error) {
    console.error('앱 언어 조회에 실패했습니다.', error);
  }
};

export const useAppLocale = () => useSyncExternalStore(subscribe, getAppLocale);
