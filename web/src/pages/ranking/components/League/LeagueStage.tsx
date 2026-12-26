import { ChevronIcon, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import LeagueGroupSelect from './LeagueGroupSelect';
import LeagueTierLadder from './LeagueTierLadder';
import LeagueGem from '@/components/LeagueGem/LeagueGem';
import { MOBILE_HORIZONTAL_PADDING } from '@/components/PageLayout/PageLayout.constants';
import { LEAGUE_TIER_COLORS } from '@/constants/league';
import { useLeagueName } from '@/hooks/useLeagueName';
import type { LeagueGroupKey } from '../../types/league';
import type { LeagueTier } from '@/apis/league/league.api';
import InfoIcon from '#/assets/svg/info-circle.svg';

interface LeagueStageProps {
  shownGroup: LeagueGroupKey;
  groupCount: number;
  myTier: LeagueTier | null;
  isMyGroup: boolean;
  daysLeft: number;
  // 아래 카드가 무대 위로 겹쳐 올라오면 자리를 비워 둔다.
  hasOverlappingCard: boolean;
  onTierSelect: (tier: LeagueTier) => void;
  onGroupSelect: (groupNo: number) => void;
  onBackToMine: () => void;
  onGuideOpen: () => void;
}

const LeagueStage = ({
  shownGroup,
  groupCount,
  myTier,
  isMyGroup,
  daysLeft,
  hasOverlappingCard,
  onTierSelect,
  onGroupSelect,
  onBackToMine,
  onGuideOpen,
}: LeagueStageProps) => {
  const { t } = useTranslation();
  const { getTierName, getLeagueName } = useLeagueName();
  const device = useDevice();
  const { tier, groupNo } = shownGroup;
  const colors = LEAGUE_TIER_COLORS[tier];
  // 조가 하나뿐인 단계에는 조 번호를 붙이지 않는다.
  const hasManyGroups = groupCount > 1;

  return (
    <Container
      isPhone={device === 'mobile'}
      lightColor={colors.light}
      hasOverlappingCard={hasOverlappingCard}
    >
      <TopRow>
        {myTier !== null && !isMyGroup && (
          <BackButton type="button" onClick={onBackToMine}>
            <ChevronIcon direction="left" width={16} height={16} />
            {t('ranking.league.backToMine')}
          </BackButton>
        )}
        <DaysLeft>
          {daysLeft > 0
            ? t('ranking.league.daysLeft', { count: daysLeft })
            : t('ranking.league.endsToday')}
        </DaysLeft>
      </TopRow>

      <StageGem tier={tier} size={68} shadowColor={colors.dark} />

      <NameRow>
        <LeagueName aria-live="polite">
          {isMyGroup && hasManyGroups
            ? t('ranking.league.nameWithGroup', {
                tier: getTierName(tier),
                groupNo,
              })
            : getLeagueName(tier)}
        </LeagueName>
        <GuideButton
          type="button"
          aria-label={t('ranking.league.openGuide')}
          onClick={onGuideOpen}
        >
          <InfoIcon width={20} height={20} />
        </GuideButton>
        {!isMyGroup && hasManyGroups && (
          <LeagueGroupSelect
            groupNo={groupNo}
            groupCount={groupCount}
            onGroupSelect={onGroupSelect}
          />
        )}
      </NameRow>

      <LeagueTierLadder
        selectedTier={tier}
        myTier={myTier}
        onTierSelect={onTierSelect}
      />
    </Container>
  );
};

export default LeagueStage;

/*
 * 단계의 밝은 색을 흰 바탕에 옅게 깐 무대. 색 뒤의 16진수는 불투명도다(BF 75%, 2E 18%).
 * 휴대폰은 화면 양 끝까지 채우고, 더 넓은 화면은 둥근 상자로 둔다.
 */
const Container = styled.section<{
  isPhone: boolean;
  lightColor: string;
  hasOverlappingCard: boolean;
}>`
  margin: ${({ isPhone }) =>
    isPhone ? `0 -${MOBILE_HORIZONTAL_PADDING}px` : '0'};
  padding: ${({ hasOverlappingCard }) =>
    `8px 16px ${hasOverlappingCard ? '44px' : '20px'}`};
  border-radius: ${({ isPhone }) => (isPhone ? '0' : '24px')};

  display: flex;
  flex-direction: column;
  align-items: center;

  background: ${({ lightColor, theme }) =>
    `radial-gradient(120% 90% at 50% 30%, ${lightColor}BF, ${lightColor}2E 72%, ${theme.colors.white})`};
`;

const TopRow = styled.div`
  min-height: 32px;

  display: flex;
  align-items: center;
  align-self: stretch;
`;

const BackButton = styled.button`
  min-height: 32px;
  padding: 4px 12px 4px 8px;
  border-radius: 16px;

  display: flex;
  gap: 4px;
  align-items: center;

  background: ${({ theme }) => theme.colors.textPrimary};
  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme }) => theme.fonts.t4Bold};

  cursor: pointer;
`;

const DaysLeft = styled.span`
  margin-left: auto;
  padding: 4px 12px;
  border-radius: 12px;

  background: ${({ theme }) => `${theme.colors.white}BF`};
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Bold};
`;

const StageGem = styled(LeagueGem)<{ shadowColor: string }>`
  margin-top: -12px;
  filter: ${({ shadowColor }) => `drop-shadow(0 8px 12px ${shadowColor}66)`};
`;

const NameRow = styled.div`
  margin: 4px 0 8px;

  display: flex;
  gap: 4px;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
`;

const LeagueName = styled.h2`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t8Bold};
  text-align: center;
`;

const GuideButton = styled.button`
  position: relative;

  display: inline-flex;

  background: none;
  color: ${({ theme }) => `${theme.colors.black}61`};

  cursor: pointer;

  &::before {
    position: absolute;

    content: '';
    inset: -12px;
  }
`;
