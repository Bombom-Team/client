import { ApiError } from '@bombom/shared/apis';
import { queryOptions } from '@tanstack/react-query';
import {
  getRecap,
  getRecapVisibility,
  type GetRecapParams,
  type Period,
} from './recap.api';
import { verifyRecapMember } from './verifyRecapMember';

export class RecapRefreshError extends Error {}

export const recapQueries = {
  recap: (memberId: number, params: GetRecapParams) =>
    queryOptions({
      queryKey: ['members', 'me', 'recaps', memberId, params],
      queryFn: async ({ client, queryKey }) => {
        const recap = await getRecap(params).catch(async (error: unknown) => {
          const temporary =
            error instanceof ApiError
              ? error.status >= 500 || error.status === 0
              : error instanceof TypeError;
          if (!temporary || !client.getQueryData(queryKey)) throw error;

          // 이전 기록은 같은 회원임을 다시 확인한 경우에만 유지한다.
          await verifyRecapMember(memberId);
          throw new RecapRefreshError('리캡을 갱신하지 못했어요.', {
            cause: error,
          });
        });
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
