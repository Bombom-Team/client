import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { queries } from '@/apis/queries';
import {
  MONTHLY_RANKING_REFRESH_INTERVAL_MS,
  READING_KING_MAX_RANK,
} from '@/constants/ranking';
import { useCountdown } from '@/hooks/useCountdown';

export const useRankingCountdown = () => {
  const queryClient = useQueryClient();

  const { data: monthlyReadingRank, isFetching } = useQuery(
    queries.monthlyReadingRank({ limit: READING_KING_MAX_RANK }),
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
        queryKey: queries.monthlyReadingRank({ limit: READING_KING_MAX_RANK })
          .queryKey,
      });
      queryClient.invalidateQueries({
        queryKey: queries.myMonthlyReadingRank().queryKey,
      });
    },
  });

  return { leftTime, isCompleting, isFetching };
};
