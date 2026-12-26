import { useTranslation } from 'react-i18next';
import {
  Container,
  MyRankInfo,
  NameWrapper,
  InfoWrapper,
  MyRankLabel,
  MyRankValue,
  MyReadValue,
  StreakValueWrapper,
} from './MyRank.styles';
import StreakShieldInfo from './StreakShieldInfo';
import LeagueGem from '@/components/LeagueGem/LeagueGem';
import UserBadgeInfo from '@/components/UserBadgeInfo/UserBadgeInfo';
import { useLeagueName } from '@/hooks/useLeagueName';
import { observeExposure } from '@/libs/posthog/exposure';
import type { GetMyStreakReadingRankResponse } from '@/apis/members/members.api';

interface StreakMyRankProps {
  userRank: GetMyStreakReadingRankResponse;
}

const StreakMyRank = ({ userRank }: StreakMyRankProps) => {
  const { t } = useTranslation();
  const { getLeagueName } = useLeagueName();
  const rankSummary = t('recommend.leaderboard.my.streakSummary', {
    rank: userRank.rank,
    days: userRank.dayCount,
    shieldStatus:
      userRank.streakShield.status === 'USED'
        ? t('recommend.leaderboard.my.shieldUsed')
        : t('recommend.leaderboard.my.shieldAvailable'),
  });

  return (
    <Container
      ref={observeExposure('my_rank_viewed', {
        metric: 'streak',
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
          <MyRankLabel>{t('recommend.leaderboard.my.streak')}</MyRankLabel>
        </InfoWrapper>
        <InfoWrapper>
          <MyRankValue>
            {t('recommend.leaderboard.my.rank', { rank: userRank.rank })}
          </MyRankValue>
          <StreakValueWrapper>
            <StreakShieldInfo status={userRank.streakShield.status} />
            <MyReadValue>
              {t('recommend.leaderboard.my.streakDays', {
                count: userRank.dayCount,
              })}
            </MyReadValue>
          </StreakValueWrapper>
        </InfoWrapper>
      </MyRankInfo>
    </Container>
  );
};

export default StreakMyRank;
