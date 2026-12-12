import { useLocale } from '@/libs/i18n/useLocale';

// 챌린지는 영어 지원을 보류해 한국어 화면에서만 진입점을 보여준다(docs/i18n.md의 챌린지)
export const useIsChallengeAvailable = () => useLocale() === 'ko';
