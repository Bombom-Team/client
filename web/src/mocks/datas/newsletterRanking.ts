import { getMockCategory } from './newsletterCategories';
import type {
  GetNewsletterRankingResponse,
  NewsletterRankingAgeGroup,
  NewsletterRankingSort,
} from '@/apis/newsletters/newsletters.api';

// 구독자가 많은 순서. 이미지는 클라이언트에 있는 로고를 쓴다.
const NEWSLETTERS = [
  { name: '뉴닉', image: 'newneek', category: '시사/사회' },
  { name: '어피티', image: 'uppity', category: '경제/재테크' },
  { name: '캐릿', image: 'careet', category: '트렌드/라이프' },
  {
    name: '머니네버슬립',
    image: 'money-never-sleeps',
    category: '경제/재테크',
  },
  { name: '데일리바이트', image: 'dailybyte', category: '경제/재테크' },
  { name: '긱뉴스', image: 'geeknews', category: 'IT/테크' },
  { name: 'H.730', image: 'h730', category: '문화/예술' },
  { name: '까탈로그', image: 'kkatalog', category: '트렌드/라이프' },
];

const SUBSCRIBED_NAMES = ['뉴닉', '머니네버슬립', '까탈로그'];
const RANK_CHANGE_SAMPLES = [0, -1, 1, 0, -1, 2, 0, null];

interface GetMockNewsletterRankingParams {
  language?: string | null;
  sort: NewsletterRankingSort;
  ageGroup: NewsletterRankingAgeGroup;
}

// 기준과 연령대를 바꾸면 순서가 달라져 보이도록 앞쪽을 돌려 준다.
export const getMockNewsletterRanking = ({
  sort,
  ageGroup,
  language = null,
}: GetMockNewsletterRankingParams): GetNewsletterRankingResponse => {
  const offset = (sort === 'READ_RATE' ? 5 : 0) + (ageGroup === 'ALL' ? 0 : 2);
  const ordered = NEWSLETTERS.map(
    (_, index) => NEWSLETTERS[(index + offset) % NEWSLETTERS.length]!,
  );

  return {
    rankedDate: '2026-12-26',
    data: ordered.map(({ name, image, category }, index) => ({
      newsletterId: NEWSLETTERS.findIndex((item) => item.name === name) + 1,
      name,
      imageUrl: `/assets/avif/${image}.avif`,
      category: getMockCategory(category, language).name,
      subscribeUrl: 'https://page.stibee.com/subscriptions/81111',
      source: 'EXTERNAL',
      rank: index + 1,
      rankChange: RANK_CHANGE_SAMPLES[index] ?? null,
      isNew: index === NEWSLETTERS.length - 1,
      isSubscribed: SUBSCRIBED_NAMES.includes(name),
    })),
  };
};
