import { ApiError } from '@bombom/shared/apis';
import { queryOptions, type QueryClient } from '@tanstack/react-query';
import {
  getRecap,
  getRecapVisibility,
  type GetRecapParams,
  type Period,
} from './recap.api';
import {
  readRecapVisibility,
  recapVisibilityStorage,
  VISIBILITY_CACHE_MS,
} from './recapVisibilityStorage';
import { verifyRecapMember } from './verifyRecapMember';
import { campaign } from '@/constants/recapCampaign';

const VISIBILITY_KEY = ['members', 'me', 'recaps', 'visibility'] as const;

export const clearRecapVisibility = (client: QueryClient) => {
  // 진행 중인 요청도 취소해 로그아웃 후 늦게 도착한 응답이 저장되지 않게 한다.
  client.removeQueries({ queryKey: VISIBILITY_KEY });
  recapVisibilityStorage.remove();
};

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
      queryKey: [...VISIBILITY_KEY, memberId, period],
      initialData: () => readRecapVisibility(memberId, period)?.visible,
      initialDataUpdatedAt: () =>
        readRecapVisibility(memberId, period)?.updatedAt ?? 0,
      queryFn: async ({ signal }) => {
        const visible = await getRecapVisibility(period);
        const updatedAt = Date.now();
        if (
          !signal.aborted &&
          typeof visible === 'boolean' &&
          updatedAt >= campaign.from &&
          updatedAt < campaign.until
        ) {
          recapVisibilityStorage.set({
            memberId,
            ...period,
            visible,
            updatedAt,
          });
        }
        return visible;
      },
      retry: false,
      staleTime: VISIBILITY_CACHE_MS,
      gcTime: VISIBILITY_CACHE_MS,
    }),
};
