import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { queries } from '@/apis/queries';
import { MONTHLY_RANKING_REFRESH_INTERVAL_MS } from '@/constants/ranking';
import { useCountdown } from '@/hooks/useCountdown';

// limit은 화면이 순위를 조회할 때 쓰는 값과 같아야 한다. 다르면 같은 순위를 두 번 조회하고, 시간이 다 돼도 화면의 순위가 새로 바뀌지 않는다.
export const useRankingCountdown = (limit: number) => {
  const queryClient = useQueryClient();

  const { data: monthlyReadingRank, isFetching } = useQuery(
    queries.monthlyReadingRank({ limit }),
  );

  // 렌더링마다 새로 정하면 카운트다운이 그때마다 다시 시작해, 순위를 불러오는 동안 끝없이 다시 그린다.
  const [fallbackRefreshAt] = useState(() =>
    new Date(Date.now() + MONTHLY_RANKING_REFRESH_INTERVAL_MS).toISOString(),
  );
  const nextRefreshAt = monthlyReadingRank?.nextRefreshAt ?? fallbackRefreshAt;

  const { leftTime, isCompleting } = useCountdown({
    targetTime: nextRefreshAt,
    completeDelay: 2000,
    onComplete: () => {
      queryClient.invalidateQueries({
        queryKey: queries.monthlyReadingRank({ limit }).queryKey,
      });
      queryClient.invalidateQueries({
        queryKey: queries.myMonthlyReadingRank().queryKey,
      });
    },
  });

  return { leftTime, isCompleting, isFetching };
};
