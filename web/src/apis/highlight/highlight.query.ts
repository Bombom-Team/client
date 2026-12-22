import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import {
  getHighlights,
  getHighlightStatisticsNewsletter,
  type GetHighlightsParams,
} from './highlight.api';

export const highlightQueries = {
  highlights: (params?: GetHighlightsParams) =>
    queryOptions({
      queryKey: ['highlights', params],
      queryFn: () => getHighlights(params ?? {}),
    }),

  memoArchive: (newsletterId: GetHighlightsParams['newsletterId']) =>
    infiniteQueryOptions({
      queryKey: ['highlights', 'memo-archive', newsletterId],
      initialPageParam: 0,
      queryFn: ({ pageParam }) =>
        getHighlights({ newsletterId, page: pageParam, size: 100 }),
      getNextPageParam: (lastPage, _pages, page) =>
        page + 1 < (lastPage.totalPages ?? 1) ? page + 1 : undefined,
    }),

  highlightStatisticsNewsletter: () =>
    queryOptions({
      queryKey: ['highlights', 'statistics', 'newsletters'],
      queryFn: getHighlightStatisticsNewsletter,
    }),
};
