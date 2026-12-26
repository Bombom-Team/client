import { renderHook } from '@testing-library/react';
import { useBestMonthlyRankText } from './useBestMonthlyRankText';
import type { BestMonthlyRank } from '@/apis/members/members.api';

const getText = (bestMonthlyRank: BestMonthlyRank) => {
  const { result } = renderHook(() => useBestMonthlyRankText());
  return result.current(bestMonthlyRank);
};

describe('useBestMonthlyRankText', () => {
  it('1위를 한 달만 했으면 그 달을 말한다', () => {
    expect(getText({ rank: 1, months: [6] })).toBe('6월 이달의 독서왕 1위');
  });

  it('1위를 여러 번 했으면 횟수와 달을 말한다', () => {
    expect(getText({ rank: 1, months: [7, 9, 10, 11] })).toBe(
      '이달의 독서왕 1위 4번 (7·9·10·11월)',
    );
  });

  it('1위가 없으면 가장 높았던 순위와 달을 말한다', () => {
    expect(getText({ rank: 3, months: [10, 11] })).toBe('최고 3위 (10·11월)');
  });
});
