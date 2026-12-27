import { queryOptions } from '@tanstack/react-query';
import { getRecap, getRecapVisibility, type Period } from './recap.api';

export const recapQueries = {
  recap: (memberId: number, period: Period) =>
    queryOptions({
      queryKey: ['recap', memberId, period],
      queryFn: () => getRecap(period),
      retry: false,
      // 원문에서 북마크나 하이라이트를 변경한 뒤 돌아오면 다시 조회한다.
      gcTime: 0,
      staleTime: 0,
    }),
  recapVisibility: (memberId: number, period: Period) =>
    queryOptions({
      queryKey: ['recap', 'visibility', memberId, period],
      queryFn: () => getRecapVisibility(period),
      retry: false,
      staleTime: 60000,
    }),
};
