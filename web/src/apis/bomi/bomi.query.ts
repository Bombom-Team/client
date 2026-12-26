import { queryOptions } from '@tanstack/react-query';
import { getBomiItems, getMyBomi } from './bomi.api';

export const bomiQueries = {
  // 아이템 카탈로그는 운영자가 아이템을 추가할 때만 바뀌어 길게 캐시한다
  bomiItems: () =>
    queryOptions({
      queryKey: ['bomi', 'items'],
      queryFn: getBomiItems,
      staleTime: 60 * 60 * 1000, // 1시간
    }),
  myBomi: () =>
    queryOptions({
      queryKey: ['members', 'me', 'bomi'],
      queryFn: getMyBomi,
    }),
};
