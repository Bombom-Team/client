import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import LeaderboardItem from './LeaderboardItem';
import ReadingActivityLink from './ReadingActivityLink';
import { BOARD_UNIT } from './ReadingKingLeaderboard.constants';
import { LeaderboardList, Divider } from './ReadingKingLeaderboard.styles';
import StreakMyRank from './StreakMyRank';
import { queries } from '@/apis/queries';
import { Carousel } from '@/components/Carousel/Carousel';
import { READING_KING_MAX_RANK } from '@/constants/ranking';
import { useAuth } from '@/contexts/AuthContext';
import { chunk } from '@/utils/array';

const StreakRankingContent = () => {
  const { t } = useTranslation();
  const { isLoggedIn, userProfile } = useAuth();
  const { data: streakReadingRank } = useSuspenseQuery(
    queries.streakReadingRank({ limit: READING_KING_MAX_RANK }),
  );
  const { data: streakUserRank } = useQuery({
    ...queries.myStreakReadingRank(),
    enabled: isLoggedIn,
  });

  const streakContent = streakReadingRank?.data ?? [];

  return (
    <>
      {streakContent.length > 0 && (
        <Carousel.Root>
          <Carousel.Slides>
            {chunk(streakContent, BOARD_UNIT).map(
              (leaderboard, leaderboardIndex) => (
                <Carousel.Slide key={`slide-${leaderboardIndex}`}>
                  <LeaderboardList
                    role="list"
                    aria-label={t('recommend.leaderboard.streakPageLabel', {
                      page: leaderboardIndex + 1,
                    })}
                  >
                    {leaderboard.map((item, index) => (
                      <LeaderboardItem
                        key={`rank-${index}` + item.nickname}
                        rank={item.rank}
                        name={item.nickname}
                        countText={t('recommend.leaderboard.streakDays', {
                          count: item.dayCount,
                        })}
                        badges={item.badges}
                        leagueTier={item.leagueTier}
                        isMine={item.nickname === userProfile?.nickname}
                      />
                    ))}
                  </LeaderboardList>
                </Carousel.Slide>
              ),
            )}
          </Carousel.Slides>
          <Carousel.Pager />
        </Carousel.Root>
      )}

      {streakUserRank && (
        <>
          <Divider role="separator" aria-hidden="true" />
          <StreakMyRank userRank={streakUserRank} />
          <ReadingActivityLink />
        </>
      )}
    </>
  );
};

export default StreakRankingContent;
