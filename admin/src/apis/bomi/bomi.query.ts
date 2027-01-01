import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import {
  getBomiItemOwners,
  getBomiItemPrompt,
  getBomiItems,
  getBomiItemWearerCount,
  getBomiMembers,
} from './bomi.api';
import type { GetBomiItemOwnersParams, GetBomiMembersParams } from './bomi.api';

export const bomiQueries = {
  // 부여·회수 후 아이템 목록(보유자 수), 보유자 목록, 회원 목록(보유 여부)을 함께 다시 받는다
  all: ['bomi'] as const,

  items: () =>
    queryOptions({
      queryKey: [...bomiQueries.all, 'items'] as const,
      queryFn: getBomiItems,
    }),

  // 비공개 전환 확인 직전의 인원을 보여야 해 캐시하지 않는다
  wearerCount: (itemId: number) =>
    queryOptions({
      queryKey: [...bomiQueries.all, 'wearerCount', itemId] as const,
      queryFn: () => getBomiItemWearerCount(itemId),
      gcTime: 0,
    }),

  // S3의 guides/item-prompt.md. 어드민 서버 데이터가 아니라 bomi 무효화에 묶지 않는다.
  itemPrompt: () =>
    queryOptions({
      queryKey: ['guides', 'itemPrompt'] as const,
      queryFn: getBomiItemPrompt,
    }),

  owners: (params: GetBomiItemOwnersParams) =>
    queryOptions({
      queryKey: [...bomiQueries.all, 'owners', params] as const,
      queryFn: () => getBomiItemOwners(params),
      placeholderData: keepPreviousData,
    }),

  members: (params: GetBomiMembersParams) =>
    queryOptions({
      queryKey: [...bomiQueries.all, 'members', params] as const,
      queryFn: () => getBomiMembers(params),
      placeholderData: keepPreviousData,
    }),
};
