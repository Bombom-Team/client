import styled from '@emotion/styled';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Tooltip from '@/components/Tooltip/Tooltip';
import { trackRankingItemClick } from '@/libs/googleAnalytics/rankingAnalytics';
import type { Badges, MonthlyReadingBadgeGrade } from '@/types/badges';

const BADGE_CHALLENGE_IMAGE_MAP: Record<MonthlyReadingBadgeGrade, string> = {
  GOLD: '/assets/avif/challenge-gold-medal.avif',
  SILVER: '/assets/avif/challenge-silver-medal.avif',
  BRONZE: '/assets/avif/challenge-bronze-medal.avif',
};

interface UserBadgeInfoProps {
  badges?: Badges;
}

const ChallengeBadgeInfo = ({ badges }: UserBadgeInfoProps) => {
  const { t } = useTranslation();
  const [challengeTooltipOpened, setChallengeTooltipOpened] = useState(false);

  const challengeBadgeRef = useRef<HTMLDivElement>(null);

  const challengeBadgeSrc = badges?.challenge
    ? BADGE_CHALLENGE_IMAGE_MAP[badges.challenge.grade]
    : null;

  const challengeTooltipText = badges?.challenge?.name
    ? t('recommend.leaderboard.badge.challengeTooltip', {
        name: badges.challenge.name,
        generation: badges.challenge.generation,
      })
    : '';

  const openChallengeTooltip = () => setChallengeTooltipOpened(true);
  const closeChallengeTooltip = () => setChallengeTooltipOpened(false);

  return (
    <>
      {challengeBadgeSrc && badges?.challenge && (
        <BadgeItem
          tabIndex={0}
          ref={challengeBadgeRef}
          onMouseEnter={openChallengeTooltip}
          onMouseLeave={closeChallengeTooltip}
          onFocus={openChallengeTooltip}
          onBlur={closeChallengeTooltip}
          onClick={() => trackRankingItemClick('challenge_badge')}
        >
          <Badge
            src={challengeBadgeSrc}
            alt={t('recommend.leaderboard.badge.challengeAlt', {
              name: badges.challenge.name,
              generation: badges.challenge.generation,
              grade: badges.challenge.grade,
            })}
            loading="lazy"
          />
          <Tooltip
            opened={challengeTooltipOpened}
            placement="top"
            anchorRef={challengeBadgeRef}
          >
            {challengeTooltipText}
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

export default ChallengeBadgeInfo;
