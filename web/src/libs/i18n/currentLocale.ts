import i18n from 'i18next';
import { DEFAULT_LOCALE, normalizeLocale } from './locale';
import type { Locale } from './locale';

// 라우트 loader처럼 훅을 쓸 수 없는 곳에서도 화면에 표시 중인 언어를 읽는다
// resolvedLanguage는 번역이 하나라도 있는 언어만 가리키므로, 번역이 비어 있으면 선택한 언어(language)를 쓴다
export const getCurrentLocale = (): Locale =>
  normalizeLocale(i18n.resolvedLanguage ?? i18n.language ?? '') ??
  DEFAULT_LOCALE;
