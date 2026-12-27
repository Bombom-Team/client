import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import ReadingKingRankList from './ReadingKingRankList';
import ReadingKingSkeleton from './ReadingKingSkeleton';
import YearlySummaryCard from './YearlySummaryCard';
import { RANK_LIST_MAX_RANK } from '../../constants/rankList';
import { useBestMonthlyRankText } from '../../hooks/useBestMonthlyRankText';
import RankingCaption from '../RankingCaption';
import RankingLoadError from '../RankingLoadError';
import RankingNote from '../RankingNote';
import { queries } from '@/apis/queries';
import { useLocale } from '@/libs/i18n/useLocale';
import { formatMonthDayLabel } from '@/utils/date';

// 이달의 독서왕 기록은 2026년 6월부터 남아 있어 그 해에만 최고 순위의 범위를 알린다.
const FIRST_MONTHLY_RECORD_YEAR = 2026;

const YearlyRanking = () => {
  const { t } = useTranslation();
  const locale = useLocale();
  const getBestMonthlyRankText = useBestMonthlyRankText();
  const { data, isPending, refetch } = useQuery(
    queries.yearlyReadingRank({ limit: RANK_LIST_MAX_RANK }),
  );

  if (isPending) return <ReadingKingSkeleton />;
  if (!data) return <RankingLoadError onRetry={refetch} />;

  const { year, baseDate, isClosed, readerCount, readCount } = data;
  const [, month = 1, day = 1] = baseDate.split('-').map(Number);
  const notes = [
    !isClosed && t('ranking.readingKing.yearly.ongoingNote'),
    year === FIRST_MONTHLY_RECORD_YEAR &&
      t('ranking.readingKing.yearly.firstYearNote'),
  ].filter(Boolean);

  return (
    <>
      <RankingCaption>
        {t('ranking.readingKing.yearlyInfo', {
          year,
          date: formatMonthDayLabel(month, day, locale),
        })}
      </RankingCaption>
      <YearlySummaryCard
        year={year}
        isClosed={isClosed}
        readerCount={readerCount}
        readCount={readCount}
      />
      <ReadingKingRankList
        ranks={data.data.map((item) => {
          const yearlyReadCount = t('ranking.readingKing.yearlyReadCount', {
            count: item.readCount,
          });

          return {
            rank: item.rank,
            nickname: item.nickname,
            podiumText: yearlyReadCount,
            rowText: item.bestMonthlyRank
              ? `${yearlyReadCount} · ${getBestMonthlyRankText(item.bestMonthlyRank)}`
              : yearlyReadCount,
            leagueTier: item.leagueTier,
            bomi: item.bomi ?? null,
            badges: item.badges,
          };
        })}
      />
      {notes.length > 0 && <RankingNote>{notes.join(' ')}</RankingNote>}
    </>
  );
};

export default YearlyRanking;
