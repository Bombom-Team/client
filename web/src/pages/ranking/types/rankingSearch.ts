import type { NewsletterRankingAgeGroup } from '@/apis/newsletters/newsletters.api';

export type RankingTab = 'league' | 'reading-king' | 'newsletter';

export type ReadingKingType = 'monthly' | 'streak' | 'rookie' | 'yearly';

export type NewsletterSort = 'subscribers' | 'read-rate';

// 주소에 남기는 랭킹 화면의 상태. 기본값이면 주소에 쓰지 않는다.
export interface RankingSearch {
  tab?: RankingTab;
  type?: ReadingKingType;
  sort?: NewsletterSort;
  age?: Exclude<NewsletterRankingAgeGroup, 'ALL'>;
}
