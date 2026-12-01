import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { getCurrentViewMonth, toMonthKey } from '../utils/viewMonth';
import { queries } from '@/apis/queries';

interface RankRecord {
  rank: number;
  value: number;
}

interface MonthlyRank {
  reading?: RankRecord;
  streak?: RankRecord;
}

export const useRankByMonth = () => {
  const { data: rankSummary } = useQuery(queries.rankSummary());
  const { data: myReadingRank } = useQuery(queries.myMonthlyReadingRank());
  const { data: myStreakRank } = useQuery(queries.myStreakReadingRank());
  const currentMonthKey = toMonthKey(getCurrentViewMonth());

  const rankByMonth = useMemo(() => {
    const result: Record<string, MonthlyRank> = {};

    rankSummary?.cards.forEach(({ type, rankHistory }) => {
      if (type !== 'reading' && type !== 'streak') return;

      rankHistory.forEach(({ month, rank, value }) => {
        result[month] = { ...result[month], [type]: { rank, value } };
      });
    });
    // 순위 이력은 지난달까지만 내려오므로 이번 달은 실시간 순위로 채운다.
    result[currentMonthKey] = {
      reading: myReadingRank && {
        rank: myReadingRank.rank,
        value: myReadingRank.monthlyReadCount,
      },
      streak: myStreakRank && {
        rank: myStreakRank.rank,
        value: myStreakRank.dayCount,
      },
    };

    return result;
  }, [rankSummary, myReadingRank, myStreakRank, currentMonthKey]);

  return useMemo(
    () => ({ rankByMonth, myReadingRank, myStreakRank }),
    [rankByMonth, myReadingRank, myStreakRank],
  );
};
