import type { LeagueWeekday } from '@/apis/league/league.api';

export const LEAGUE_WEEKDAYS: LeagueWeekday[] = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
];

const WEEKEND: LeagueWeekday[] = ['SATURDAY', 'SUNDAY'];

export type LeagueDayStatus = 'read' | 'today' | 'weekday' | 'weekend';

interface LeagueDay {
  day: LeagueWeekday;
  status: LeagueDayStatus;
}

interface GetLeagueDaysParams {
  readDays: LeagueWeekday[];
  daysLeft: number;
}

// 오늘은 기기 시간대가 아니라 서버가 준 남은 일수로 정한다. 일요일이 0, 월요일이 6이다.
export const getLeagueDays = ({
  readDays,
  daysLeft,
}: GetLeagueDaysParams): LeagueDay[] => {
  const today = LEAGUE_WEEKDAYS[LEAGUE_WEEKDAYS.length - 1 - daysLeft];

  return LEAGUE_WEEKDAYS.map((day) => {
    if (readDays.includes(day)) return { day, status: 'read' };
    if (day === today) return { day, status: 'today' };
    return { day, status: WEEKEND.includes(day) ? 'weekend' : 'weekday' };
  });
};
