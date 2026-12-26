import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { formatMonthList } from '../utils/monthList';
import { useLocale } from '@/libs/i18n/useLocale';
import type { BestMonthlyRank } from '@/apis/members/members.api';

// 연간 목록에 붙는 그 해 이달의 독서왕 최고 기록. 1위는 몇 번 했는지, 그 밖에는 가장 높았던 순위를 말한다.
export const useBestMonthlyRankText = () => {
  const { t } = useTranslation();
  const locale = useLocale();

  return useCallback(
    ({ rank, months }: BestMonthlyRank) => {
      const monthList = formatMonthList(months, locale);

      if (rank > 1)
        return t('ranking.readingKing.yearly.best', {
          rank,
          months: monthList,
        });
      if (months.length === 1)
        return t('ranking.readingKing.yearly.firstOnce', {
          months: monthList,
        });
      return t('ranking.readingKing.yearly.firstTimes', {
        count: months.length,
        months: monthList,
      });
    },
    [t, locale],
  );
};
