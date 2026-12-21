import { t } from 'i18next';
import type { GuideArticle } from '@/types/articles';

export const GUIDE_MAIL_STORAGE_KEY = 'guideMail';

// 번역은 화면 언어로 그릴 때 한다. 모듈을 불러올 때는 i18n이 아직 초기화되지 않았을 수 있다
export const getGuideMails = (): GuideArticle[] => [
  {
    articleId: 1,
    title: t('guide.subscribe.title'),
    contentsSummary: t('guide.subscribe.summary'),
    arrivedDateTime: '2025-08-18T11:00:00+09:00',
    expectedReadTime: 2,
    isRead: false,
    newsletter: {
      category: t('guide.category'),
      name: t('guide.newsletterName'),
    },
  },
  {
    articleId: 3,
    title: t('guide.highlight.title'),
    contentsSummary: t('guide.highlight.summary'),
    arrivedDateTime: '2025-08-18T11:10:00+09:00',
    expectedReadTime: 3,
    isRead: false,
    newsletter: {
      category: t('guide.category'),
      name: t('guide.newsletterName'),
    },
  },
];
