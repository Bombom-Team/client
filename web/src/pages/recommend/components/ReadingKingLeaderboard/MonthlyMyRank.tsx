import { useTranslation } from 'react-i18next';
import {
  Container,
  MyRankInfo,
  NameWrapper,
  InfoWrapper,
  MyRankLabel,
  MyRankValue,
  MyReadValue,
  ProgressBox,
  ProgressLabel,
} from './MyRank.styles';
import LeagueGem from '@/components/LeagueGem/LeagueGem';
import ProgressBar from '@/components/ProgressBar/ProgressBar';
import UserBadgeInfo from '@/components/UserBadgeInfo/UserBadgeInfo';
import { useLeagueName } from '@/hooks/useLeagueName';
import { observeExposure } from '@/libs/posthog/exposure';
import { calculateRate } from '@/utils/math';
import type { GetMyMonthlyReadingRankResponse } from '@/apis/members/members.api';

interface MonthlyMyRankProps {
  userRank: GetMyMonthlyReadingRankResponse;
}

const MonthlyMyRank = ({ userRank }: MonthlyMyRankProps) => {
  const { t } = useTranslation();
  const { getLeagueName } = useLeagueName();
  const progressRate = calculateRate(
    userRank.monthlyReadCount,
    userRank.monthlyReadCount + userRank.nextRankDifference,
  );

  const rankSummary = t('recommend.leaderboard.my.monthlySummary', {
    rank: userRank.rank,
    readCount: userRank.monthlyReadCount,
    difference: userRank.nextRankDifference,
    rate: progressRate,
  });

  return (
    <Container
      ref={observeExposure('my_rank_viewed', {
        metric: 'monthly',
        data_state: userRank.rank ? 'ready' : 'no_rank',
      })}
      aria-label={rankSummary}
      tabIndex={0}
    >
      <MyRankInfo>
        <InfoWrapper>
          <NameWrapper>
            <MyRankLabel>
              {t('recommend.leaderboard.my.nickname', {
                nickname: userRank.nickname,
              })}
            </MyRankLabel>
            {userRank.leagueTier && (
              <LeagueGem
                tier={userRank.leagueTier}
                size={20}
                alt={getLeagueName(userRank.leagueTier)}
              />
            )}
            <UserBadgeInfo badges={userRank.badges} />
          </NameWrapper>
          <MyRankLabel>
            {t('recommend.leaderboard.my.readNewsletters')}
          </MyRankLabel>
        </InfoWrapper>
        <InfoWrapper>
          <MyRankValue>
            {t('recommend.leaderboard.my.rank', { rank: userRank.rank })}
          </MyRankValue>
          <MyReadValue>
            {t('recommend.leaderboard.my.readCount', {
              count: userRank.monthlyReadCount,
            })}
          </MyReadValue>
        </InfoWrapper>
      </MyRankInfo>

      <ProgressBox>
        <InfoWrapper>
          <ProgressLabel>
            {t('recommend.leaderboard.my.toNextRank')}
          </ProgressLabel>
          <ProgressLabel>
            {t('recommend.leaderboard.my.readMore', {
              count: userRank.nextRankDifference,
            })}
          </ProgressLabel>
        </InfoWrapper>
        <ProgressBar rate={progressRate} />
      </ProgressBox>
    </Container>
  );
};

export default MonthlyMyRank;
