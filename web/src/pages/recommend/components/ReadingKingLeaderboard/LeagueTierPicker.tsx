import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import LeagueGem from '@/components/LeagueGem/LeagueGem';
import { LEAGUE_TIER_COLORS, LEAGUE_TIERS } from '@/constants/league';
import { useLeagueName } from '@/hooks/useLeagueName';
import type { LeagueTier } from '@/apis/league/league.api';

// 다이아몬드부터 새싹까지 높은 단계가 앞에 온다.
const TIERS_FROM_TOP = [...LEAGUE_TIERS].reverse();

interface LeagueTierPickerProps {
  selectedTier: LeagueTier;
  myTier: LeagueTier | null;
  onTierSelect: (tier: LeagueTier) => void;
}

const LeagueTierPicker = ({
  selectedTier,
  myTier,
  onTierSelect,
}: LeagueTierPickerProps) => {
  const { t } = useTranslation();
  const { getTierName } = useLeagueName();

  return (
    <Container role="group" aria-label={t('ranking.league.ladderLabel')}>
      {TIERS_FROM_TOP.map((tier) => {
        const isSelected = tier === selectedTier;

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
            <LeagueGem tier={tier} size={28} />
            {tier === myTier && <MyDot />}
          </TierButton>
        );
      })}
    </Container>
  );
};

export default LeagueTierPicker;

const Container = styled.div`
  padding: 8px;
  border-radius: 24px;

  display: flex;
  justify-content: space-between;

  background: ${({ theme }) => theme.colors.backgroundHover};
`;

/* 좁은 휴대폰에서는 여덟 개가 한 줄에 들어가도록 버튼이 조금 줄어든다. */
const TierButton = styled.button<{ selected: boolean; ringColor: string }>`
  position: relative;
  width: 100%;
  max-width: 36px;
  border-radius: 50%;
  box-shadow: ${({ selected, ringColor }) =>
    selected ? `0 0 0 2px ${ringColor}` : 'none'};

  display: flex;
  align-items: center;
  justify-content: center;

  background: ${({ selected, theme }) =>
    selected ? theme.colors.white : 'transparent'};

  aspect-ratio: 1;
  cursor: pointer;

  img {
    filter: ${({ selected }) => (selected ? 'none' : 'grayscale(1)')};
    opacity: ${({ selected }) => (selected ? 1 : 0.45)};
    transition:
      filter 0.15s ease,
      opacity 0.15s ease;
  }

  @media (hover: hover) {
    &:hover img {
      filter: none;
      opacity: 1;
    }
  }
`;

const MyDot = styled.span`
  position: absolute;
  top: 0;
  right: 0;
  width: 8px;
  height: 8px;
  border: 1px solid ${({ theme }) => theme.colors.white};
  border-radius: 50%;

  background: ${({ theme }) => theme.colors.primaryBomBom};
`;
