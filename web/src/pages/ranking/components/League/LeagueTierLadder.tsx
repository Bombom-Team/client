import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import LeagueGem from '@/components/LeagueGem/LeagueGem';
import { LEAGUE_TIER_COLORS, LEAGUE_TIERS } from '@/constants/league';
import { useLeagueName } from '@/hooks/useLeagueName';
import { isHigherLeagueTier } from '@/utils/leagueTier';
import type { LeagueTier } from '@/apis/league/league.api';

interface LeagueTierLadderProps {
  selectedTier: LeagueTier;
  myTier: LeagueTier | null;
  onTierSelect: (tier: LeagueTier) => void;
}

const LeagueTierLadder = ({
  selectedTier,
  myTier,
  onTierSelect,
}: LeagueTierLadderProps) => {
  const { t } = useTranslation();
  const { getTierName } = useLeagueName();

  return (
    <Container role="group" aria-label={t('ranking.league.ladderLabel')}>
      {LEAGUE_TIERS.map((tier) => {
        const isSelected = tier === selectedTier;
        const isAboveMine = myTier !== null && isHigherLeagueTier(tier, myTier);

        return (
          <TierButton
            key={tier}
            type="button"
            aria-pressed={isSelected}
            aria-label={t('ranking.league.viewTier', {
              tier: getTierName(tier),
            })}
            selected={isSelected}
            ringColor={LEAGUE_TIER_COLORS[tier].dark}
            onClick={() => onTierSelect(tier)}
          >
            <GemWrapper dimmed={isAboveMine && !isSelected}>
              <LeagueGem tier={tier} size={isSelected ? 24 : 20} />
            </GemWrapper>
            {tier === myTier && !isSelected && (
              <MyMark>{t('ranking.me')}</MyMark>
            )}
          </TierButton>
        );
      })}
    </Container>
  );
};

export default LeagueTierLadder;

const Container = styled.div`
  padding: 4px 8px;
  border-radius: 20px;

  display: flex;
  gap: 4px;
  align-items: center;

  background: ${({ theme }) => `${theme.colors.white}B3`};
`;

const TierButton = styled.button<{ selected: boolean; ringColor: string }>`
  position: relative;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  box-shadow: ${({ selected, ringColor }) =>
    selected ? `0 0 0 2px ${ringColor}` : 'none'};

  display: flex;
  align-items: center;
  justify-content: center;

  background: ${({ selected, theme }) =>
    selected ? theme.colors.white : 'transparent'};

  cursor: pointer;

  /* 보석은 작게 두고 누르는 영역만 위아래로 넓힌다. */
  &::before {
    position: absolute;

    content: '';
    inset: -8px -2px;
  }
`;

const GemWrapper = styled.span<{ dimmed: boolean }>`
  display: inline-flex;

  filter: ${({ dimmed }) => (dimmed ? 'grayscale(1)' : 'none')};
  opacity: ${({ dimmed }) => (dimmed ? 0.45 : 1)};
`;

const MyMark = styled.span`
  position: absolute;
  bottom: -12px;
  left: 50%;
  padding: 0 4px;
  border-radius: 8px;

  background: ${({ theme }) => theme.colors.primaryBomBom};
  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme }) => theme.fonts.t1Bold};
  white-space: nowrap;

  transform: translateX(-50%);
`;
