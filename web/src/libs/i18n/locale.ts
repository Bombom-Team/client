export const SUPPORTED_LOCALES = ['ko', 'en'] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'ko';

// 기기·브라우저 언어에 한국어도 영어도 없으면 영어로 표시한다
const UNSUPPORTED_LANGUAGE_LOCALE: Locale = 'en';

const isSupportedLocale = (value: string): value is Locale =>
  SUPPORTED_LOCALES.some((locale) => locale === value);

export const normalizeLocale = (languageTag: string): Locale | null => {
  const language = languageTag.toLowerCase().split('-')[0] ?? '';

  return isSupportedLocale(language) ? language : null;
};

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');

interface GetPreferredLanguagesParams {
  deviceLanguages: unknown;
  browserLanguages: readonly string[];
}

export const getPreferredLanguages = ({
  deviceLanguages,
  browserLanguages,
}: GetPreferredLanguagesParams): readonly string[] =>
  isStringArray(deviceLanguages) && deviceLanguages.length > 0
    ? deviceLanguages
    : browserLanguages;

interface ResolveLocaleParams {
  // 지난 로그인 때 저장한 계정 언어. 로그인 회원은 계정 언어를 우선한다.
  accountLocale?: string;
  storedLocale: string | undefined;
  preferredLanguages: readonly string[];
}

export const resolveLocale = ({
  accountLocale,
  storedLocale,
  preferredLanguages,
}: ResolveLocaleParams): Locale => {
  const languageTags = [
    accountLocale,
    storedLocale,
    ...preferredLanguages,
  ].filter((languageTag): languageTag is string => Boolean(languageTag));

  return (
    languageTags.map(normalizeLocale).find((locale) => locale !== null) ??
    UNSUPPORTED_LANGUAGE_LOCALE
  );
};
