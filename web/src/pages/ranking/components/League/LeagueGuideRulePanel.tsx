import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import LeagueGem from '@/components/LeagueGem/LeagueGem';
import { LEAGUE_TIERS } from '@/constants/league';
import { useLeagueName } from '@/hooks/useLeagueName';
import type { LeagueTier } from '@/apis/league/league.api';

const GROUP_SIZE = 20;
const ZONE_SIZE = 5;

type Zone = 'promotion' | 'stay' | 'demotion';

const getZone = (index: number): Zone => {
  if (index < ZONE_SIZE) return 'promotion';
  if (index >= GROUP_SIZE - ZONE_SIZE) return 'demotion';
  return 'stay';
};

interface LeagueGuideRulePanelProps {
  myTier: LeagueTier | null;
}

const LeagueGuideRulePanel = ({ myTier }: LeagueGuideRulePanelProps) => {
  const { t } = useTranslation();
  const { getTierName } = useLeagueName();

  return (
    <Container>
      <TierList>
        {LEAGUE_TIERS.map((tier) => (
          <TierItem key={tier} selected={tier === myTier}>
            <LeagueGem tier={tier} size={28} />
            {getTierName(tier)}
          </TierItem>
        ))}
      </TierList>

      <Description>{t('ranking.league.guide.description')}</Description>

      <ZoneWrapper>
        <ZoneBar aria-hidden="true">
          {Array.from({ length: GROUP_SIZE }, (_, index) => (
            <ZoneCell key={index} zone={getZone(index)} />
          ))}
        </ZoneBar>
        <ZoneLabels>
          <ZoneLabel zone="promotion">
            {t('ranking.league.guide.promotion')}
          </ZoneLabel>
          <ZoneLabel zone="stay">{t('ranking.league.guide.stay')}</ZoneLabel>
          <ZoneLabel zone="demotion">
            {t('ranking.league.guide.demotion')}
          </ZoneLabel>
        </ZoneLabels>
      </ZoneWrapper>
    </Container>
  );
};

export default LeagueGuideRulePanel;

const Container = styled.div`
  display: flex;
  gap: 12px;
  flex-direction: column;
`;

const TierList = styled.ol`
  display: grid;
  gap: 4px 0;

  grid-template-columns: repeat(auto-fit, minmax(40px, 1fr));
`;

const TierItem = styled.li<{ selected: boolean }>`
  padding: 4px 0;
  border-radius: 12px;

  display: flex;
  gap: 4px;
  flex-direction: column;
  align-items: center;

  background: ${({ selected, theme }) =>
    selected ? `${theme.colors.primaryBomBom}16` : 'transparent'};
  color: ${({ selected, theme }) =>
    selected ? theme.colors.primaryDark : theme.colors.textSecondary};
  font: ${({ selected, theme }) =>
    selected ? theme.fonts.t1Bold : theme.fonts.t1Regular};
  white-space: nowrap;
`;

const Description = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};

  word-break: keep-all;
`;

const ZoneWrapper = styled.div`
  display: flex;
  gap: 8px;
  flex-direction: column;
`;

const ZoneBar = styled.div`
  display: flex;
  gap: 4px;
`;

const ZoneCell = styled.span<{ zone: Zone }>`
  height: 24px;
  border-radius: 4px;

  flex: 1;

  background: ${({ zone, theme }) => {
    if (zone === 'promotion') return theme.colors.leaguePromotionLight;
    if (zone === 'demotion') return theme.colors.leagueDemotionLight;
    return theme.colors.dividers;
  }};
`;

const ZoneLabels = styled.div`
  display: flex;
  gap: 8px;
  justify-content: space-between;
`;

const ZoneLabel = styled.span<{ zone: Zone }>`
  color: ${({ zone, theme }) => {
    if (zone === 'promotion') return theme.colors.leaguePromotion;
    if (zone === 'demotion') return theme.colors.leagueDemotion;
    return theme.colors.textTertiary;
  }};
  font: ${({ zone, theme }) =>
    zone === 'stay' ? theme.fonts.t2Regular : theme.fonts.t2Bold};
`;
