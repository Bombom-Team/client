import i18n from 'i18next';
import { DEFAULT_LOCALE, normalizeLocale } from './locale';
import type { Locale } from './locale';

// 라우트 loader처럼 훅을 쓸 수 없는 곳에서도 화면에 표시 중인 언어를 읽는다
export const getCurrentLocale = (): Locale =>
  normalizeLocale(i18n.resolvedLanguage ?? '') ?? DEFAULT_LOCALE;
