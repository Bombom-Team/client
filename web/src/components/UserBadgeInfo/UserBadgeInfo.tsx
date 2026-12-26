import styled from '@emotion/styled';
import ChallengeBadgeInfo from './ChallengeBadgeInfo';
import RankingBadgeInfo from './RankingBadgeInfo';
import StreakBadgeInfo from './StreakBadgeInfo';
import { useIsChallengeAvailable } from '@/hooks/useIsChallengeAvailable';
import type { Badges } from '@/types/badges';

interface UserBadgeInfoProps {
  badges?: Badges;
}

const UserBadgeInfo = ({ badges }: UserBadgeInfoProps) => {
  const isChallengeAvailable = useIsChallengeAvailable();

  return (
    <Container>
      {isChallengeAvailable && <ChallengeBadgeInfo badges={badges} />}
      <RankingBadgeInfo badges={badges} />
      <StreakBadgeInfo badges={badges} />
    </Container>
  );
};

export default UserBadgeInfo;

const Container = styled.div`
  display: flex;
  gap: 4px;
  flex-shrink: 0;
`;
