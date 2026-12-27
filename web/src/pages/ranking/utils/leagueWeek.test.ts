import { getLeagueDays } from './leagueWeek';

const getStatuses = (params: Parameters<typeof getLeagueDays>[0]) =>
  getLeagueDays(params).map(({ status }) => status);

describe('getLeagueDays', () => {
  it('남은 날이 나흘이면 수요일을 오늘로 표시한다', () => {
    expect(
      getStatuses({ readDays: ['MONDAY', 'TUESDAY'], daysLeft: 4 }),
    ).toEqual([
      'read',
      'read',
      'today',
      'weekday',
      'weekday',
      'weekend',
      'weekend',
    ]);
  });

  it('오늘 이미 읽었으면 오늘이 아니라 읽은 날로 표시한다', () => {
    expect(getStatuses({ readDays: ['WEDNESDAY'], daysLeft: 4 })[2]).toBe(
      'read',
    );
  });

  it('남은 날이 없으면 일요일을 오늘로 표시한다', () => {
    expect(getStatuses({ readDays: [], daysLeft: 0 })[6]).toBe('today');
  });

  it('읽지 않고 지나간 날은 남은 날과 같은 모양으로 둔다', () => {
    expect(getStatuses({ readDays: [], daysLeft: 4 })[0]).toBe('weekday');
  });
});
