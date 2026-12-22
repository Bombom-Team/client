import { useState } from 'react';
import { newTrackingId } from './context';

// 조건 자체는 전송하지 않는다. 이전 조건으로 돌아와도 새 목록으로 집계한다.
export const useListId = (filters: unknown[]) => {
  const key = JSON.stringify(filters);
  const [list, setList] = useState(() => ({ key, id: newTrackingId() }));
  if (list.key === key) return list.id;
  const next = { key, id: newTrackingId() };
  setList(next);
  return next.id;
};
