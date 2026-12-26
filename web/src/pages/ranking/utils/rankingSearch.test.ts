import { parseRankingSearch } from './rankingSearch';

describe('parseRankingSearch', () => {
  it('아는 값이면 그대로 쓴다', () => {
    expect(
      parseRankingSearch({
        tab: 'newsletter',
        type: 'yearly',
        sort: 'read-rate',
        age: 'AGE20S',
      }),
    ).toEqual({
      tab: 'newsletter',
      type: 'yearly',
      sort: 'read-rate',
      age: 'AGE20S',
    });
  });

  it('모르는 값이면 버려서 기본 화면을 보여 준다', () => {
    expect(
      parseRankingSearch({ tab: 'fun', type: 1, sort: null, age: 'ALL' }),
    ).toEqual({
      tab: undefined,
      type: undefined,
      sort: undefined,
      age: undefined,
    });
  });
});
