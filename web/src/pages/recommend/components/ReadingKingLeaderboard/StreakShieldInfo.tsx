import styled from '@emotion/styled';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Tooltip from '@/components/Tooltip/Tooltip';
import { trackRankingItemClick } from '@/libs/googleAnalytics/rankingAnalytics';
import ShieldOutlineIcon from '#/assets/svg/shield-outline.svg';
import ShieldIcon from '#/assets/svg/shield.svg';

interface StreakShieldInfoProps {
  status?: 'AVAILABLE' | 'USED';
}

const StreakShieldInfo = ({ status }: StreakShieldInfoProps) => {
  const { t } = useTranslation();
  const [tooltipOpened, setTooltipOpened] = useState(false);
  const shieldRef = useRef<HTMLDivElement>(null);
  const isUsed = status === 'USED';
  const tooltipText = isUsed
    ? t('recommend.leaderboard.shield.tooltipUsed')
    : t('recommend.leaderboard.shield.tooltip');

  const openTooltip = () => setTooltipOpened(true);
  const closeTooltip = () => setTooltipOpened(false);

  return (
    <Container
      tabIndex={0}
      ref={shieldRef}
      aria-label={tooltipText}
      onMouseEnter={openTooltip}
      onMouseLeave={closeTooltip}
      onFocus={openTooltip}
      onBlur={closeTooltip}
      onClick={() => trackRankingItemClick('streak_shield')}
    >
      {isUsed ? (
        <ShieldOutlineIcon width={24} height={24} aria-hidden />
      ) : (
        <ShieldIcon width={24} height={24} aria-hidden />
      )}
      <Tooltip opened={tooltipOpened} placement="top" anchorRef={shieldRef}>
        {tooltipText}
      </Tooltip>
    </Container>
  );
};

export default StreakShieldInfo;

const Container = styled.div`
  position: relative;
  z-index: ${({ theme }) => theme.zIndex.base};
  width: 32px;
  height: 32px;

  display: flex;
  align-items: center;
  justify-content: center;
`;
