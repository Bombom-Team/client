import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import LeaderboardItem from './LeaderboardItem';
import MonthlyMyRank from './MonthlyMyRank';
import ReadingActivityLink from './ReadingActivityLink';
import { RANKING } from './ReadingKingLeaderboard.constants';
import { LeaderboardList, Divider } from './ReadingKingLeaderboard.styles';
import { queries } from '@/apis/queries';
import { Carousel } from '@/components/Carousel/Carousel';
import { useAuth } from '@/contexts/AuthContext';
import { chunk } from '@/utils/array';

const MonthlyRankingContent = () => {
  const { t } = useTranslation();
  const { isLoggedIn } = useAuth();
  const { data: monthlyReadingRank } = useSuspenseQuery(
    queries.monthlyReadingRank({ limit: RANKING.maxRank }),
  );
  const { data: userRank } = useQuery({
    ...queries.myMonthlyReadingRank(),
    enabled: isLoggedIn,
  });

  const monthlyContent = monthlyReadingRank?.data ?? [];

  return (
    <>
      {monthlyContent.length > 0 && (
        <Carousel.Root loop>
          <Carousel.Slides>
            {chunk(monthlyContent, RANKING.boardUnit).map(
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
                      />
                    ))}
                  </LeaderboardList>
                </Carousel.Slide>
              ),
            )}
          </Carousel.Slides>
          <Carousel.NavButtons position="bottom" />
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
