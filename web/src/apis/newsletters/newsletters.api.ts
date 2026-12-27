import { fetcher } from '@bombom/shared/apis';
import type { Locale } from '@/libs/i18n/locale';
import type { components, operations } from '@/types/openapi';

export const getCategoryNames = (language: Locale) =>
  fetcher.get<components['schemas']['CategoryNameResponse'][]>({
    path: '/newsletters/categories',
    query: { language },
  });

export type Category = components['schemas']['CategoryResponse'];

export type GetNewslettersResponse = {
  categories: Category[];
  newsletters: components['schemas']['NewsletterResponse'][];
};

export type GetNewslettersParams = NonNullable<
  operations['getNewsletters']['parameters']['query']
>;

export const getNewsletters = async (params: GetNewslettersParams) => {
  return await fetcher.get<GetNewslettersResponse>({
    path: '/newsletters',
    query: params,
  });
};

export type GetNewsletterDetailParams =
  operations['getNewsletterWithDetail']['parameters']['path'] &
    NonNullable<operations['getNewsletterWithDetail']['parameters']['query']>;
export type GetNewsletterWithDetailResponse =
  components['schemas']['NewsletterWithDetailResponse'];

export const getNewsletterDetail = async ({
  id,
  ...params
}: GetNewsletterDetailParams) => {
  return await fetcher.get<GetNewsletterWithDetailResponse>({
    path: `/newsletters/${id}`,
    query: params,
  });
};

// TODO(랭킹 탭): 백엔드 배포 후 OpenAPI 타입으로 교체
export type NewsletterRankingSort = 'SUBSCRIBER_COUNT' | 'READ_RATE';

// TODO(랭킹 탭): 백엔드 배포 후 OpenAPI 타입으로 교체
export type NewsletterRankingAgeGroup =
  | 'ALL'
  | 'AGE10S'
  | 'AGE20S'
  | 'AGE30S'
  | 'AGE40S'
  | 'AGE50PLUS';

// fetcher의 query 타입에 맞추려고 interface 대신 type으로 선언한다.
export type GetNewsletterRankingParams = {
  sort: NewsletterRankingSort;
  ageGroup: NewsletterRankingAgeGroup;
  language: Locale;
  limit: number;
};

// TODO(랭킹 탭): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface NewsletterRankItem {
  newsletterId: number;
  name: string;
  imageUrl: string;
  category: string;
  subscribeUrl: string;
  source: components['schemas']['NewsletterResponse']['source'];
  rank: number;
  rankChange: number | null;
  isNew: boolean;
  isSubscribed: boolean;
}

// TODO(랭킹 탭): 백엔드 배포 후 OpenAPI 타입으로 교체
// 아직 한 번도 순위를 매기지 않았으면 rankedDate가 null이다.
export interface GetNewsletterRankingResponse {
  rankedDate: string | null;
  data: NewsletterRankItem[];
}

export const getNewsletterRanking = async (
  params: GetNewsletterRankingParams,
) => {
  return await fetcher.get<GetNewsletterRankingResponse>({
    path: '/newsletters/ranking',
    query: params,
  });
};
