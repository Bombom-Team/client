// 서버의 LeagueXp와 같은 값이다. 화면에 규칙을 설명할 때만 쓰고, 실제 점수는 서버가 준 값을 그대로 보여 준다.
export const LEAGUE_XP = {
  visit: 3,
  read: 10,
  firstRead: 10,
  arrivalDay: 5,
  threeDays: 50,
  fiveDays: 100,
  keepWeek: 10,
  maxKeepBonus: 50,
} as const;
