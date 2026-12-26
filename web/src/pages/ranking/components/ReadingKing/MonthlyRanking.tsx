import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import ReadingKingRankList from './ReadingKingRankList';
import ReadingKingSkeleton from './ReadingKingSkeleton';
import RankingCaption from '../RankingCaption';
import RankingLoadError from '../RankingLoadError';
import { queries } from '@/apis/queries';
import { READING_KING_MAX_RANK } from '@/constants/ranking';
import { useRankingCountdown } from '@/hooks/useRankingCountdown';
import { padTimeDigit } from '@/utils/time';

const MonthlyRanking = () => {
  const { t } = useTranslation();
  const { data, isPending, refetch } = useQuery(
    queries.monthlyReadingRank({ limit: READING_KING_MAX_RANK }),
  );
  const { leftTime } = useRankingCountdown();

  return (
    <>
      <RankingCaption>
        {t('ranking.readingKing.monthlyInfo')} ·{' '}
        <Countdown>
          {`${padTimeDigit(leftTime.minutes)}:${padTimeDigit(leftTime.seconds)}`}
        </Countdown>
      </RankingCaption>
      {isPending && <ReadingKingSkeleton />}
      {!isPending && !data && <RankingLoadError onRetry={refetch} />}
      {data && (
        <ReadingKingRankList
          ranks={data.data.map((item) => {
            const readCount = t('ranking.readingKing.readCount', {
              count: item.monthlyReadCount,
            });

            return {
              rank: item.rank,
              nickname: item.nickname,
              podiumText: readCount,
              rowText: readCount,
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

export default MonthlyRanking;

const Countdown = styled.strong`
  color: ${({ theme }) => theme.colors.primaryBomBom};
  font: ${({ theme }) => theme.fonts.t3Bold};

  font-variant-numeric: tabular-nums;
`;
