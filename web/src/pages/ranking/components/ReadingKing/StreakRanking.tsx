import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import ReadingKingRankList from './ReadingKingRankList';
import ReadingKingSkeleton from './ReadingKingSkeleton';
import { RANK_LIST_MAX_RANK } from '../../constants/rankList';
import RankingCaption from '../RankingCaption';
import RankingLoadError from '../RankingLoadError';
import { queries } from '@/apis/queries';
import ShieldIcon from '#/assets/svg/shield.svg';

const StreakRanking = () => {
  const { t } = useTranslation();
  const { data, isPending, refetch } = useQuery(
    queries.streakReadingRank({ limit: RANK_LIST_MAX_RANK }),
  );
  const readers = data?.data.filter((item) => item.dayCount > 0);

  return (
    <>
      <RankingCaption>
        <ShieldIcon width={16} height={16} aria-hidden />
        {t('ranking.readingKing.streakInfo')}
      </RankingCaption>
      {isPending && <ReadingKingSkeleton />}
      {!isPending && !data && <RankingLoadError onRetry={refetch} />}
      {readers && (
        <ReadingKingRankList
          ranks={readers.map((item) => {
            const streakDays = t('ranking.readingKing.streakDays', {
              count: item.dayCount,
            });

            return {
              rank: item.rank,
              nickname: item.nickname,
              podiumText: streakDays,
              rowText: streakDays,
              leagueTier: item.leagueTier,
              bomi: item.bomi ?? null,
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
