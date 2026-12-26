import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import LeaderboardItem from './LeaderboardItem';
import MonthlyMyRank from './MonthlyMyRank';
import ReadingActivityLink from './ReadingActivityLink';
import { BOARD_UNIT } from './ReadingKingLeaderboard.constants';
import { LeaderboardList, Divider } from './ReadingKingLeaderboard.styles';
import { queries } from '@/apis/queries';
import { Carousel } from '@/components/Carousel/Carousel';
import { READING_KING_MAX_RANK } from '@/constants/ranking';
import { useAuth } from '@/contexts/AuthContext';
import { chunk } from '@/utils/array';

const MonthlyRankingContent = () => {
  const { t } = useTranslation();
  const { isLoggedIn, userProfile } = useAuth();
  const { data: monthlyReadingRank } = useSuspenseQuery(
    queries.monthlyReadingRank({ limit: READING_KING_MAX_RANK }),
  );
  const { data: userRank } = useQuery({
    ...queries.myMonthlyReadingRank(),
    enabled: isLoggedIn,
  });

  const monthlyContent = monthlyReadingRank?.data ?? [];

  return (
    <>
      {monthlyContent.length > 0 && (
        <Carousel.Root>
          <Carousel.Slides>
            {chunk(monthlyContent, BOARD_UNIT).map(
              (leaderboard, leaderboardIndex) => (
                <Carousel.Slide key={`slide-${leaderboardIndex}`}>
                  <LeaderboardList
                    role="list"
                    aria-label={t('recommend.leaderboard.monthlyPageLabel', {
                      page: leaderboardIndex + 1,
                    })}
                  >
                    {leaderboard.map((item, index) => (
                      <LeaderboardItem
                        key={`rank-${index}` + item.nickname}
                        rank={item.rank}
                        name={item.nickname}
                        countText={t('recommend.leaderboard.readCount', {
                          count: item.monthlyReadCount,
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

      {userRank && (
        <>
          <Divider role="separator" aria-hidden="true" />
          <MonthlyMyRank userRank={userRank} />
          <ReadingActivityLink />
        </>
      )}
    </>
  );
};

export default MonthlyRankingContent;
