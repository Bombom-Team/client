import { useQuery } from '@tanstack/react-query';
import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import LeaderboardItem from './LeaderboardItem';
import LeagueZoneLine from './LeagueZoneLine';
import { BOARD_UNIT } from './ReadingKingLeaderboard.constants';
import { EmptyText, LeaderboardList } from './ReadingKingLeaderboard.styles';
import ReadingKingLeaderboardSkeleton from './ReadingKingLeaderboardSkeleton';
import { queries } from '@/apis/queries';
import { Carousel } from '@/components/Carousel/Carousel';
import { useLeagueName } from '@/hooks/useLeagueName';
import { chunk } from '@/utils/array';
import { getLowerLeagueTier, getUpperLeagueTier } from '@/utils/leagueTier';
import type { LeagueTier } from '@/apis/league/league.api';

interface LeagueRankListProps {
  tier: LeagueTier;
  groupNo: number;
  hasMembers: boolean;
  // 내 조를 볼 때만 넘긴다.
  myNickname: string | null;
}

const LeagueRankList = ({
  tier,
  groupNo,
  hasMembers,
  myNickname,
}: LeagueRankListProps) => {
  const { t } = useTranslation();
  const { getTierName, getLeagueName } = useLeagueName();
  const { data, isPending } = useQuery({
    ...queries.leagueGroup({ tier, groupNo }),
    enabled: hasMembers,
  });

  if (!hasMembers)
    return <EmptyText>{t('ranking.league.emptyTier')}</EmptyText>;
  if (isPending) return <ReadingKingLeaderboardSkeleton />;
  if (!data) return <EmptyText>{t('ranking.status.loadFailed')}</EmptyText>;

  const { members, promotionCount, demotionCount } = data;
  const upperTier = getUpperLeagueTier(tier);
  const lowerTier = getLowerLeagueTier(tier);
  const firstStayingIndex = promotionCount;
  const firstDemotedIndex = members.length - demotionCount;

  return (
    <Carousel.Root key={`${tier}-${groupNo}`}>
      <Carousel.Slides>
        {chunk(members, BOARD_UNIT).map((pageMembers, pageIndex) => (
          <Carousel.Slide key={`slide-${pageIndex}`}>
            <LeaderboardList
              role="list"
              aria-label={t('recommend.leaderboard.leaguePageLabel', {
                league: getLeagueName(tier),
                page: pageIndex + 1,
              })}
            >
              {pageMembers.map((member, index) => {
                const memberIndex = pageIndex * BOARD_UNIT + index;

                return (
                  <Fragment key={member.nickname}>
                    {upperTier &&
                      promotionCount > 0 &&
                      memberIndex === firstStayingIndex && (
                        <LeagueZoneLine
                          zone="promotion"
                          isPageTop={index === 0}
                        >
                          {t('recommend.leaderboard.promotionLine', {
                            tier: getTierName(upperTier),
                          })}
                        </LeagueZoneLine>
                      )}
                    {lowerTier &&
                      demotionCount > 0 &&
                      memberIndex === firstDemotedIndex && (
                        <LeagueZoneLine zone="demotion" isPageTop={index === 0}>
                          {t('recommend.leaderboard.demotionLine', {
                            tier: getTierName(lowerTier),
                          })}
                        </LeagueZoneLine>
                      )}
                    <LeaderboardItem
                      rank={member.rank}
                      name={member.nickname}
                      countText={`${member.score} XP`}
                      badges={member.badges}
                      isMine={member.nickname === myNickname}
                    />
                  </Fragment>
                );
              })}
            </LeaderboardList>
          </Carousel.Slide>
        ))}
      </Carousel.Slides>
      <Carousel.Pager />
    </Carousel.Root>
  );
};

export default LeagueRankList;
