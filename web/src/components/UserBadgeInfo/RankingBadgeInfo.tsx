import styled from '@emotion/styled';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Tooltip from '@/components/Tooltip/Tooltip';
import { trackRankingItemClick } from '@/libs/googleAnalytics/rankingAnalytics';
import type { Badges, MonthlyReadingBadgeGrade } from '@/types/badges';

const BADGE_RANKING_IMAGE_MAP: Record<MonthlyReadingBadgeGrade, string> = {
  GOLD: '/assets/png/ranking_gold.png',
  SILVER: '/assets/png/ranking_silver.png',
  BRONZE: '/assets/png/ranking_bronze.png',
};

interface UserBadgeInfoProps {
  badges?: Badges;
}

const RankingBadgeInfo = ({ badges }: UserBadgeInfoProps) => {
  const { t } = useTranslation();
  const [rankingTooltipOpened, setRankingTooltipOpened] = useState(false);
  const rankingBadgeRef = useRef<HTMLDivElement>(null);

  const rankingBadgeSrc = badges?.monthlyRanking
    ? BADGE_RANKING_IMAGE_MAP[badges.monthlyRanking.grade]
    : null;

  const rankingTooltipText = badges?.monthlyRanking
    ? t('recommend.leaderboard.badge.rankingTooltip', {
        year: badges.monthlyRanking.year,
        month: badges.monthlyRanking.month,
        grade: t(
          `recommend.leaderboard.badge.rankingGrade.${badges.monthlyRanking.grade}`,
        ),
      })
    : '';

  const openRankingTooltip = () => setRankingTooltipOpened(true);
  const closeRankingTooltip = () => setRankingTooltipOpened(false);

  return (
    <>
      {rankingBadgeSrc && badges?.monthlyRanking && (
        <BadgeItem
          tabIndex={0}
          ref={rankingBadgeRef}
          onMouseEnter={openRankingTooltip}
          onMouseLeave={closeRankingTooltip}
          onFocus={openRankingTooltip}
          onBlur={closeRankingTooltip}
          onClick={() => trackRankingItemClick('ranking_badge')}
        >
          <Badge
            src={rankingBadgeSrc}
            alt={t('recommend.leaderboard.badge.rankingAlt', {
              year: badges.monthlyRanking.year,
              month: badges.monthlyRanking.month,
              grade: badges.monthlyRanking.grade,
            })}
            loading="lazy"
          />
          <Tooltip
            opened={rankingTooltipOpened}
            placement="top"
            anchorRef={rankingBadgeRef}
          >
            {rankingTooltipText}
          </Tooltip>
        </BadgeItem>
      )}
    </>
  );
};

const BadgeItem = styled.div`
  position: relative;
  z-index: ${({ theme }) => theme.zIndex.base};

  display: flex;
  align-items: center;
`;

const Badge = styled.img`
  width: 32px;
  height: 32px;

  object-fit: contain;
`;

export default RankingBadgeInfo;
