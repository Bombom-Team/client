import { useQuery, useQueryClient } from '@tanstack/react-query';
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

  const nextRefreshAt =
    monthlyReadingRank?.nextRefreshAt ??
    new Date(Date.now() + MONTHLY_RANKING_REFRESH_INTERVAL_MS).toISOString();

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
