import { queryOptions } from '@tanstack/react-query';
import { getRecap, getRecapVisibility, type Period } from './recap.api';
import { verifyRecapMember } from './verifyRecapMember';

export const recapQueries = {
  recap: (memberId: number, period: Period) =>
    queryOptions({
      queryKey: ['members', 'me', 'recaps', memberId, period],
      queryFn: async () => {
        const recap = await getRecap(period);
        await verifyRecapMember(memberId);
        return recap;
      },
      refetchOnWindowFocus: 'always',
      retry: false,
      // 원문에서 북마크나 하이라이트를 변경한 뒤 돌아오면 다시 조회한다.
      gcTime: 0,
      staleTime: 0,
    }),
  recapVisibility: (memberId: number, period: Period) =>
    queryOptions({
      queryKey: ['members', 'me', 'recaps', 'visibility', memberId, period],
      queryFn: async () => {
        const visible = await getRecapVisibility(period);
        await verifyRecapMember(memberId);
        return visible;
      },
      retry: false,
      staleTime: 60000,
    }),
};
