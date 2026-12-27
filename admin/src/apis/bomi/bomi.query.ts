import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { getBomiItemOwners, getBomiItems, getBomiMembers } from './bomi.api';
import type { GetBomiItemOwnersParams, GetBomiMembersParams } from './bomi.api';

export const bomiQueries = {
  // 부여·회수 후 아이템 목록(보유자 수), 보유자 목록, 회원 목록(보유 여부)을 함께 다시 받는다
  all: ['bomi'] as const,

  items: () =>
    queryOptions({
      queryKey: [...bomiQueries.all, 'items'] as const,
      queryFn: getBomiItems,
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
