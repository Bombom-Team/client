import { queryOptions } from '@tanstack/react-query';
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
    queryOptions({
      queryKey: ['highlights', 'memo-archive', newsletterId],
      queryFn: async ({ signal }) => {
        const fetchPage = (page: number) => {
          signal.throwIfAborted();
          const params = { newsletterId, page, size: 100 };
          return getHighlights(params);
        };
        const first = await fetchPage(0);
        const result = [...(first.content ?? [])];
        for (let index = 1; index < (first.totalPages ?? 1); index++) {
          const next = await fetchPage(index);
          result.push(...(next.content ?? []));
        }
        return Array.from(
          new Map(result.map((item) => [item.id, item])).values(),
        );
      },
    }),

  highlightStatisticsNewsletter: () =>
    queryOptions({
      queryKey: ['highlights', 'statistics', 'newsletters'],
      queryFn: getHighlightStatisticsNewsletter,
    }),
};
