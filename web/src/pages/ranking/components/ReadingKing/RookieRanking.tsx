import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import ReadingKingRankList from './ReadingKingRankList';
import ReadingKingSkeleton from './ReadingKingSkeleton';
import RankingCaption from '../RankingCaption';
import RankingLoadError from '../RankingLoadError';
import RankingNote from '../RankingNote';
import { queries } from '@/apis/queries';
import { READING_KING_MAX_RANK } from '@/constants/ranking';

const RookieRanking = () => {
  const { t } = useTranslation();
  const { data, isPending, refetch } = useQuery(
    queries.rookieReadingRank({ limit: READING_KING_MAX_RANK }),
  );

  return (
    <>
      <RankingCaption>{t('ranking.readingKing.rookieInfo')}</RankingCaption>
      {isPending && <ReadingKingSkeleton />}
      {!isPending && !data && <RankingLoadError onRetry={refetch} />}
      {data && (
        <ReadingKingRankList
          ranks={data.data.map((item) => {
            const readCount = t('ranking.readingKing.readCount', {
              count: item.readCount,
            });
            const joinedDays = t('ranking.readingKing.joinedDays', {
              count: item.joinedDays,
            });

            return {
              rank: item.rank,
              nickname: item.nickname,
              podiumText: readCount,
              rowText: `${joinedDays} · ${readCount}`,
              leagueTier: item.leagueTier,
              badges: item.badges,
              rankChange: item.rankChange,
              isNew: item.isNew,
            };
          })}
        />
      )}
      <RankingNote>{t('ranking.readingKing.rookieNote')}</RankingNote>
    </>
  );
};

export default RookieRanking;
