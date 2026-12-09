import { queryOptions } from '@tanstack/react-query';
import {
  getNewsletterDetail,
  getNewsletters,
  type GetNewsletterDetailParams,
  type GetNewslettersParams,
} from './newsletters.api';

export const newslettersQueries = {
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
};
