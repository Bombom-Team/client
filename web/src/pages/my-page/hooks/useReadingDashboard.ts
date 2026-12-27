import { monthlyReportQueries } from '@bombom/shared/apis/monthlyreport';
import { useQuery } from '@tanstack/react-query';
import { FREQUENT_NEWSLETTER_LIMIT } from '../constants/readingActivity';
import { useIsAccountLocaleApplied } from '@/libs/i18n/useIsAccountLocaleApplied';
import { useLocale } from '@/libs/i18n/useLocale';
import type { ViewMonth } from '../types/viewMonth';

export const useReadingDashboard = ({ year, month }: ViewMonth) => {
  const language = useLocale();
  const isLocaleApplied = useIsAccountLocaleApplied();

  return useQuery({
    ...monthlyReportQueries.getReadingDashboard({
      year,
      month,
      limit: FREQUENT_NEWSLETTER_LIMIT,
      language,
    }),
    enabled: isLocaleApplied,
  });
};
