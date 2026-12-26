import styled from '@emotion/styled';
import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getLeagueDays, type LeagueDayStatus } from '../../utils/leagueWeek';
import type { LeagueWeekday } from '@/apis/league/league.api';

interface LeagueWeekDaysProps {
  readDays: LeagueWeekday[];
  daysLeft: number;
}

const LeagueWeekDays = ({ readDays, daysLeft }: LeagueWeekDaysProps) => {
  const { t } = useTranslation();
  const days = getLeagueDays({ readDays, daysLeft });
  const readDayLabels = days
    .filter(({ status }) => status === 'read')
    .map(({ day }) => t(`ranking.league.record.weekday.${day}`));

  return (
    <Container
      role="img"
      aria-label={
        readDayLabels.length > 0
          ? t('ranking.league.record.readDays', {
              days: readDayLabels.join(', '),
            })
          : t('ranking.league.record.noReadDays')
      }
    >
      {days.map(({ day, status }) => (
        <DayCircle key={day} status={status}>
          {status === 'read' ? (
            <Check size={12} strokeWidth={4} />
          ) : (
            t(`ranking.league.record.weekday.${day}`)
          )}
        </DayCircle>
      ))}
    </Container>
  );
};

export default LeagueWeekDays;

const Container = styled.div`
  display: flex;
  gap: 2px;
  flex-shrink: 0;
`;

const DayCircle = styled.span<{ status: LeagueDayStatus }>`
  width: 24px;
  height: 24px;
  border-radius: 50%;
  box-shadow: ${({ status, theme }) =>
    status === 'today'
      ? `inset 0 0 0 2px ${theme.colors.primaryBomBom}`
      : 'none'};

  display: flex;
  align-items: center;
  justify-content: center;

  background: ${({ status, theme }) => {
    if (status === 'read') return theme.colors.primaryBomBom;
    if (status === 'today') return theme.colors.white;
    if (status === 'weekend') return theme.colors.backgroundHover;
    return theme.colors.disabledBackground;
  }};
  color: ${({ status, theme }) => {
    if (status === 'read') return theme.colors.white;
    if (status === 'today') return theme.colors.primaryDark;
    if (status === 'weekend') return `${theme.colors.disabledText}99`;
    return theme.colors.textTertiary;
  }};
  font: ${({ theme }) => theme.fonts.t1Bold};
`;
