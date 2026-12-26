import type { RankingSearch } from '../types/rankingSearch';

const pickOption = <T extends string>(value: unknown, options: readonly T[]) =>
  options.find((option) => option === value);

// 주소를 직접 고쳐 모르는 값이 들어오면 기본 화면을 보여 준다.
export const parseRankingSearch = (
  search: Record<string, unknown>,
): RankingSearch => ({
  tab: pickOption(search.tab, ['league', 'reading-king', 'newsletter']),
  type: pickOption(search.type, ['monthly', 'streak', 'rookie', 'yearly']),
  sort: pickOption(search.sort, ['subscribers', 'read-rate']),
  age: pickOption(search.age, [
    'AGE10S',
    'AGE20S',
    'AGE30S',
    'AGE40S',
    'AGE50PLUS',
  ]),
});
