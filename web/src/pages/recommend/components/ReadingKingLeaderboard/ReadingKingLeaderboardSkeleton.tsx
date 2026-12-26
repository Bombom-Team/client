import LeaderboardItemSkeleton from './LeaderboardItemSkeleton';
import { BOARD_UNIT } from './ReadingKingLeaderboard.constants';
import { LeaderboardList } from './ReadingKingLeaderboard.styles';

const ReadingKingLeaderboardSkeleton = () => {
  return (
    <LeaderboardList>
      {Array.from({ length: BOARD_UNIT }).map((_, index) => (
        <LeaderboardItemSkeleton key={`skeletonLeaderboard-${index}`} />
      ))}
    </LeaderboardList>
  );
};

export default ReadingKingLeaderboardSkeleton;
