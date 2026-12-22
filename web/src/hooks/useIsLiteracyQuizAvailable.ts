import { useLocale } from '@/libs/i18n/useLocale';

// 문해력 평가는 한국어 글을 읽는 시험이라 한국어 화면에서만 보여준다(docs/i18n.md의 범위)
export const useIsLiteracyQuizAvailable = () => useLocale() === 'ko';
