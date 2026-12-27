import { useSuspenseQuery } from '@tanstack/react-query';
import { bomiQueries } from '@/apis/bomi/bomi.query';

// 아이템 단건 API가 없어 목록에서 찾는다. 없는 아이템이면 undefined다.
export const useBomiItem = (itemId: number) => {
  const { data: items } = useSuspenseQuery(bomiQueries.items());
  return items.find(({ id }) => id === itemId);
};
