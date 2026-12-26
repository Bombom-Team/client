import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import ReadingKingRankList from './ReadingKingRankList';
import ReadingKingSkeleton from './ReadingKingSkeleton';
import { RANK_LIST_MAX_RANK } from '../../constants/rankList';
import RankingCaption from '../RankingCaption';
import RankingLoadError from '../RankingLoadError';
import { queries } from '@/apis/queries';
import { useRankingCountdown } from '@/hooks/useRankingCountdown';
import { padTimeDigit } from '@/utils/time';

const MonthlyRanking = () => {
  const { t } = useTranslation();
  const { data, isPending, refetch } = useQuery(
    queries.monthlyReadingRank({ limit: RANK_LIST_MAX_RANK }),
  );
  const { leftTime } = useRankingCountdown(RANK_LIST_MAX_RANK);
  // 매월 1일에는 모두 0부터 다시 세어 공동 1위가 된다. 아직 읽지 않은 사람은 순위에 올리지 않는다.
  const readers = data?.data.filter((item) => item.monthlyReadCount > 0);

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
      {readers && (
        <ReadingKingRankList
          ranks={readers.map((item) => {
            const readCount = t('ranking.readingKing.readCount', {
              count: item.monthlyReadCount,
            });

            return {
              rank: item.rank,
              nickname: item.nickname,
              podiumText: readCount,
              rowText: readCount,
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

export default MonthlyRanking;

const Countdown = styled.strong`
  color: ${({ theme }) => theme.colors.primaryBomBom};
  font: ${({ theme }) => theme.fonts.t3Bold};

  font-variant-numeric: tabular-nums;
`;
