import { fetcher } from '@bombom/shared/apis';

// TODO(period-recap): 백엔드 배포 후 OpenAPI 타입으로 교체
export type Period = { startDate: string; endDate: string };
type Article = { articleId: number; title: string };
export type Recap = {
  reading: {
    articleCount: number;
    newsletterCount: number;
    monthly: { yearMonth: string; readCount: number }[];
    topNewsletters: {
      newsletterId: number;
      name: string;
      imageUrl: string | null;
      readCount: number;
    }[];
    categories: {
      categoryId: number | null;
      name: string;
      readCount: number;
    }[];
  };
  bookmarks: { count: number; articles: Article[] };
  highlights: (Article & { text: string; highlightedOn: string })[];
  challenge: {
    participatedCount: number;
    completedCount: number;
    attendanceDays: number;
    averageAttendanceRate: number;
    medals: {
      challengeId: number;
      title: string;
      grade: 'GOLD' | 'SILVER' | 'BRONZE';
    }[];
  };
};
export const getRecap = (query: Period) =>
  fetcher.get<Recap>({ path: '/members/me/recaps', query });
export const getRecapVisibility = (query: Period) =>
  fetcher.get<boolean>({ path: '/members/me/recaps/visibility', query });
