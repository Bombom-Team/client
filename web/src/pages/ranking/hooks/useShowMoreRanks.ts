import { useCallback, useMemo, useState } from 'react';
import { RANK_LIST_PAGE_SIZE } from '../constants/rankList';

// 받아 둔 순위를 한 묶음씩 이어서 보여 준다. nextRange는 다음에 보일 줄의 차례이고, 다 보여 줬으면 null이다.
export const useShowMoreRanks = <T>(ranks: T[]) => {
  const [visibleCount, setVisibleCount] = useState(RANK_LIST_PAGE_SIZE);

  const visibleRanks = useMemo(
    () => ranks.slice(0, visibleCount),
    [ranks, visibleCount],
  );
  const nextRange = useMemo(
    () =>
      ranks.length > visibleCount
        ? {
            start: visibleCount + 1,
            end: Math.min(visibleCount + RANK_LIST_PAGE_SIZE, ranks.length),
          }
        : null,
    [ranks.length, visibleCount],
  );
  const showMore = useCallback(
    () => setVisibleCount((prev) => prev + RANK_LIST_PAGE_SIZE),
    [],
  );

  return { visibleRanks, nextRange, showMore };
};
