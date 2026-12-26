import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';

interface LeagueGoalProgressProps {
  label: string;
  goalDays: number;
  readDayCount: number;
  bonusXp: number;
}

// 읽은 날마다 한 칸씩 차고, 다 차면 오른쪽 끝의 보너스를 받는다.
const LeagueGoalProgress = ({
  label,
  goalDays,
  readDayCount,
  bonusXp,
}: LeagueGoalProgressProps) => {
  const { t } = useTranslation();
  const filledCount = Math.min(readDayCount, goalDays);

  return (
    <Container>
      <LabelRow>
        {label}
        <Bonus>+{bonusXp} XP</Bonus>
      </LabelRow>
      <Segments
        role="img"
        aria-label={t('ranking.league.record.goalProgress', {
          goal: label,
          count: filledCount,
        })}
      >
        {Array.from({ length: goalDays }, (_, index) => (
          <Segment key={index} filled={index < filledCount} />
        ))}
      </Segments>
    </Container>
  );
};

export default LeagueGoalProgress;

const Container = styled.div`
  display: flex;
  gap: 4px;
  flex-direction: column;
`;

const LabelRow = styled.p`
  display: flex;
  gap: 4px;
  align-items: baseline;
  justify-content: space-between;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t2Regular};
  white-space: nowrap;
`;

const Bonus = styled.span`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t2Bold};
`;

const Segments = styled.div`
  display: flex;
  gap: 4px;
`;

const Segment = styled.span<{ filled: boolean }>`
  height: 4px;
  border-radius: 4px;

  flex: 1;

  background: ${({ filled, theme }) =>
    filled ? theme.colors.primaryBomBom : theme.colors.dividers};
`;
