import { queryOptions } from '@tanstack/react-query';
import {
  getCategoryNames,
  getNewsletterDetail,
  getNewsletterRanking,
  getNewsletters,
  type GetNewsletterDetailParams,
  type GetNewsletterRankingParams,
  type GetNewslettersParams,
} from './newsletters.api';
import type { Locale } from '@/libs/i18n/locale';

export const newslettersQueries = {
  categoryNames: (language: Locale) =>
    queryOptions({
      queryKey: ['newsletters', 'categories', language],
      queryFn: async () => {
        const categories = await getCategoryNames(language);
        return new Map(
          categories.map(({ originalName, name }) => [originalName, name]),
        );
      },
      staleTime: 1000 * 60 * 60,
      enabled: language !== 'ko',
    }),

  newsletters: (params: GetNewslettersParams) =>
    queryOptions({
      queryKey: ['newsletters', params],
      queryFn: () => getNewsletters(params),
      staleTime: 1000 * 60 * 60 * 24 * 3, // 3 days
      gcTime: 1000 * 60 * 60 * 24 * 7, // 7 days
    }),

  newsletterDetail: ({ id, ...params }: GetNewsletterDetailParams) =>
    queryOptions({
      queryKey: ['newsletters', id, params],
      queryFn: () => getNewsletterDetail({ id, ...params }),
    }),

  newsletterRanking: (params: GetNewsletterRankingParams) =>
    queryOptions({
      queryKey: ['newsletters', 'ranking', params],
      queryFn: () => getNewsletterRanking(params),
    }),
};
