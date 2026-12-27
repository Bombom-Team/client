import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import { LEAGUE_XP } from '../../constants/leagueXp';

const LeagueGuideXpPanel = () => {
  const { t } = useTranslation();

  const rules = [
    {
      title: t('ranking.league.guide.visit'),
      hint: t('ranking.league.guide.visitHint'),
      xp: LEAGUE_XP.visit,
      bonuses: [],
    },
    {
      title: t('ranking.league.guide.read'),
      hint: t('ranking.league.guide.readHint'),
      xp: LEAGUE_XP.read,
      bonuses: [
        {
          title: t('ranking.league.guide.firstRead'),
          xp: LEAGUE_XP.firstRead,
        },
        {
          title: t('ranking.league.guide.arrivalDay'),
          xp: LEAGUE_XP.arrivalDay,
        },
      ],
    },
    {
      title: t('ranking.league.guide.threeDays'),
      hint: t('ranking.league.guide.threeDaysHint'),
      xp: LEAGUE_XP.threeDays,
      bonuses: [],
    },
    {
      title: t('ranking.league.guide.fiveDays'),
      hint: t('ranking.league.guide.fiveDaysHint'),
      xp: LEAGUE_XP.fiveDays,
      bonuses: [],
    },
    {
      title: t('ranking.league.guide.keep'),
      hint: t('ranking.league.guide.keepHint'),
      // 이어 온 주 수에 따라 커지므로 처음 받는 값과 최대값을 함께 보여 준다.
      xp: `${LEAGUE_XP.keepWeek}~${LEAGUE_XP.maxKeepBonus}`,
      bonuses: [],
    },
  ];

  return (
    <Container>
      {rules.map(({ title, hint, xp, bonuses }) => (
        <RuleItem key={title}>
          <RuleRow>
            <RuleText>
              <RuleTitle>{title}</RuleTitle>
              <RuleHint>{hint}</RuleHint>
            </RuleText>
            <RuleXp>+{xp} XP</RuleXp>
          </RuleRow>
          {bonuses.map((bonus) => (
            <BonusRow key={bonus.title}>
              {bonus.title}
              <BonusXp>+{bonus.xp} XP</BonusXp>
            </BonusRow>
          ))}
        </RuleItem>
      ))}
    </Container>
  );
};

export default LeagueGuideXpPanel;

const Container = styled.ul`
  display: flex;
  flex-direction: column;
`;

const RuleItem = styled.li`
  padding: 12px 0;

  display: flex;
  gap: 8px;
  flex-direction: column;

  &:not(:first-of-type) {
    border-top: 1px solid ${({ theme }) => theme.colors.dividers};
  }

  &:first-of-type {
    padding-top: 0;
  }

  &:last-of-type {
    padding-bottom: 0;
  }
`;

const RuleRow = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
`;

const RuleText = styled.div`
  min-width: 0;

  display: flex;
  gap: 4px;
  flex-direction: column;
`;

const RuleTitle = styled.p`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Bold};
`;

const RuleHint = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Regular};

  word-break: keep-all;
`;

const RuleXp = styled.span`
  flex-shrink: 0;

  color: ${({ theme }) => theme.colors.primaryDark};
  font: ${({ theme }) => theme.fonts.t5Bold};
`;

const BonusRow = styled.p`
  padding: 8px 12px;
  border-radius: 12px;

  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;

  background: ${({ theme }) => `${theme.colors.primaryBomBom}10`};
  color: ${({ theme }) => theme.colors.categoryOrange};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;

const BonusXp = styled.span`
  flex-shrink: 0;

  color: ${({ theme }) => theme.colors.primaryDark};
  font: ${({ theme }) => theme.fonts.t4Bold};
`;
