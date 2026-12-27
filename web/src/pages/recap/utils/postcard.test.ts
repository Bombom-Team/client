import { changeLanguage } from 'i18next';
import { metrics } from './postcard';
import type { Recap } from '@/apis/recap/recap.api';

const recap: Recap = {
  reading: {
    articleCount: 1234,
    newsletterCount: 1,
    monthly: [],
    topNewsletters: [
      { newsletterId: 1, name: '어피티', imageUrl: null, readCount: 1234 },
    ],
    categories: [],
  },
  bookmarks: { count: 0, articles: [] },
  highlights: [],
  challenge: {
    completedCount: 1,
    participatedCount: 1,
    attendanceDays: 20,
    averageAttendanceRate: 100,
    medals: [],
  },
};

afterEach(async () => {
  await changeLanguage('ko');
});

it('영어로 엽서를 만들면 뉴스레터 이름을 유지하고 챌린지 통계를 제외한다', async () => {
  await changeLanguage('en');
  expect(metrics(recap)).toEqual([
    { label: 'Issues read', value: '1,234 issues' },
    { label: 'Newsletters', value: '1' },
    { label: 'Bookmarks', value: '0' },
    { label: 'Most read', value: '어피티' },
  ]);
});

it('한국어로 엽서를 만들면 수료한 챌린지와 평균 출석률을 포함한다', () => {
  expect(metrics(recap).slice(4)).toEqual([
    { label: '수료한 챌린지', value: '1개' },
    { label: '평균 출석률(보호일 포함)', value: '100%' },
  ]);
});
