import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import LeagueGoalProgress from './LeagueGoalProgress';
import LeagueWeekDays from './LeagueWeekDays';
import { LEAGUE_XP } from '../../constants/leagueXp';
import type { LeagueRecord } from '@/apis/league/league.api';

// 이 날수를 채운 주가 이어질수록 다음 주 월요일에 받는 보너스가 커진다.
const KEEP_GOAL_DAYS = 3;

interface LeagueRecordCardProps {
  record: LeagueRecord;
  daysLeft: number;
}

const LeagueRecordCard = ({ record, daysLeft }: LeagueRecordCardProps) => {
  const { t } = useTranslation();
  const readDayCount = record.readDays.length;
  const hasKeepBonus = record.keepBonus > 0;
  const isKeepGoalReached = readDayCount >= KEEP_GOAL_DAYS;

  return (
    <Container>
      <TopRow>
        <Title>{t('ranking.league.record.title')}</Title>
        <Summary>
          <Rank>{t('ranking.league.rank', { rank: record.rank })}</Rank> ·{' '}
          {record.score} XP
        </Summary>
      </TopRow>

      <WeekRow>
        <LeagueWeekDays readDays={record.readDays} daysLeft={daysLeft} />
        <GoalList>
          <LeagueGoalProgress
            label={t('ranking.league.record.threeDays')}
            goalDays={KEEP_GOAL_DAYS}
            readDayCount={readDayCount}
            bonusXp={LEAGUE_XP.threeDays}
          />
          <LeagueGoalProgress
            label={t('ranking.league.record.fiveDays')}
            goalDays={5}
            readDayCount={readDayCount}
            bonusXp={LEAGUE_XP.fiveDays}
          />
        </GoalList>
      </WeekRow>

      <KeepRow>
        {hasKeepBonus ? (
          <KeepText>
            <KeepWeeks>
              {t('ranking.league.record.keepWeeks', {
                count: record.keepWeeks,
              })}
            </KeepWeeks>{' '}
            · {t('ranking.league.record.keepBonusGiven')}
          </KeepText>
        ) : (
          <KeepText>
            {isKeepGoalReached
              ? t('ranking.league.record.keepNextWeekReached')
              : t('ranking.league.record.keepNextWeek')}
          </KeepText>
        )}
        <KeepBonus>
          +{hasKeepBonus ? record.keepBonus : LEAGUE_XP.keepWeek} XP
        </KeepBonus>
      </KeepRow>
    </Container>
  );
};

export default LeagueRecordCard;

const Container = styled.section`
  padding: 12px;
  border: 1px solid ${({ theme }) => theme.colors.dividers};
  border-radius: 20px;
  box-shadow: 0 8px 20px rgb(0 0 0 / 8%);

  background: ${({ theme }) => theme.colors.white};
`;

const TopRow = styled.div`
  display: flex;
  gap: 8px;
  align-items: baseline;
  justify-content: space-between;
`;

const Title = styled.h3`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Bold};
`;

const Summary = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;

const Rank = styled.strong`
  color: ${({ theme }) => theme.colors.primaryDark};
  font: ${({ theme }) => theme.fonts.t6Bold};
`;

/* 화면이 좁거나 글자가 커져 한 줄에 못 들어가면 목표 막대가 다음 줄로 내려간다. */
const WeekRow = styled.div`
  margin-top: 8px;

  display: flex;
  gap: 8px 12px;
  flex-wrap: wrap;
  align-items: center;
`;

const GoalList = styled.div`
  min-width: 96px;

  display: flex;
  gap: 8px;
  flex: 1;
  flex-direction: column;
`;

const KeepRow = styled.div`
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed ${({ theme }) => theme.colors.primaryLight};

  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
`;

const KeepText = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;

const KeepWeeks = styled.strong`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t3Bold};
`;

const KeepBonus = styled.span`
  color: ${({ theme }) => theme.colors.primaryDark};
  font: ${({ theme }) => theme.fonts.t3Bold};
  white-space: nowrap;
`;
