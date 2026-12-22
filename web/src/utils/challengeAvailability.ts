import type { Locale } from '@/libs/i18n/locale';

// 챌린지는 영어 지원을 보류해 한국어 화면에서만 연다(docs/i18n.md의 챌린지)
export const isChallengeAvailable = (locale: Locale) => locale === 'ko';
