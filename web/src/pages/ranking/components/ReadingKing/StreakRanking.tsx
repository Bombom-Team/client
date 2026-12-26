import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import ReadingKingRankList from './ReadingKingRankList';
import ReadingKingSkeleton from './ReadingKingSkeleton';
import RankingCaption from '../RankingCaption';
import RankingLoadError from '../RankingLoadError';
import { queries } from '@/apis/queries';
import { READING_KING_MAX_RANK } from '@/constants/ranking';
import ShieldIcon from '#/assets/svg/shield.svg';

const StreakRanking = () => {
  const { t } = useTranslation();
  const { data, isPending, refetch } = useQuery(
    queries.streakReadingRank({ limit: READING_KING_MAX_RANK }),
  );

  return (
    <>
      <RankingCaption>
        <ShieldIcon width={16} height={16} aria-hidden />
        {t('ranking.readingKing.streakInfo')}
      </RankingCaption>
      {isPending && <ReadingKingSkeleton />}
      {!isPending && !data && <RankingLoadError onRetry={refetch} />}
      {data && (
        <ReadingKingRankList
          ranks={data.data.map((item) => {
            const streakDays = t('ranking.readingKing.streakDays', {
              count: item.dayCount,
            });

            return {
              rank: item.rank,
              nickname: item.nickname,
              podiumText: streakDays,
              rowText: streakDays,
              leagueTier: item.leagueTier,
              badges: item.badges ?? null,
              rankChange: item.rankChange,
              isNew: item.isNew,
            };
          })}
        />
      )}
    </>
  );
};

export default StreakRanking;
