import styled from '@emotion/styled';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Tooltip from '@/components/Tooltip/Tooltip';
import { trackRankingItemClick } from '@/libs/googleAnalytics/rankingAnalytics';
import type { Badges, StreakBadgeTier } from '@/types/badges';

const STREAK_BADGE_IMAGE_MAP: Record<StreakBadgeTier, string> = {
  SEVEN: '/assets/png/streak-badge-7.png',
  FIFTEEN: '/assets/png/streak-badge-15.png',
  THIRTY: '/assets/png/streak-badge-30.png',
  FIFTY: '/assets/png/streak-badge-50.png',
  HUNDRED: '/assets/png/streak-badge-100.png',
  TWO_HUNDRED: '/assets/png/streak-badge-200.png',
  THREE_HUNDRED: '/assets/png/streak-badge-300.png',
  FOUR_HUNDRED: '/assets/png/streak-badge-400.png',
  FIVE_HUNDRED: '/assets/png/streak-badge-500.png',
};

const STREAK_BADGE_DAYS_MAP: Record<StreakBadgeTier, number> = {
  SEVEN: 7,
  FIFTEEN: 15,
  THIRTY: 30,
  FIFTY: 50,
  HUNDRED: 100,
  TWO_HUNDRED: 200,
  THREE_HUNDRED: 300,
  FOUR_HUNDRED: 400,
  FIVE_HUNDRED: 500,
};

interface StreakBadgeInfoProps {
  badges?: Badges;
}

const StreakBadgeInfo = ({ badges }: StreakBadgeInfoProps) => {
  const { t } = useTranslation();
  const [tooltipOpened, setTooltipOpened] = useState(false);
  const badgeRef = useRef<HTMLDivElement>(null);

  const streakBadgeSrc = badges?.streak
    ? STREAK_BADGE_IMAGE_MAP[badges.streak.tier]
    : null;

  const daysLabel = badges?.streak
    ? t('recommend.leaderboard.badge.streakDays', {
        days: STREAK_BADGE_DAYS_MAP[badges.streak.tier],
      })
    : '';
  const tooltipText = badges?.streak
    ? t('recommend.leaderboard.badge.streakTooltip', { days: daysLabel })
    : '';

  const openTooltip = () => setTooltipOpened(true);
  const closeTooltip = () => setTooltipOpened(false);

  return (
    <>
      {streakBadgeSrc && badges?.streak && (
        <BadgeItem
          tabIndex={0}
          ref={badgeRef}
          onMouseEnter={openTooltip}
          onMouseLeave={closeTooltip}
          onFocus={openTooltip}
          onBlur={closeTooltip}
          onClick={() => trackRankingItemClick('streak_badge')}
        >
          <Badge
            src={streakBadgeSrc}
            alt={t('recommend.leaderboard.badge.streakAlt', {
              days: daysLabel,
            })}
            loading="lazy"
          />
          <Tooltip opened={tooltipOpened} placement="top" anchorRef={badgeRef}>
            {tooltipText}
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

export default StreakBadgeInfo;
