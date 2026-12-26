import {
  getLowerLeagueTier,
  getUpperLeagueTier,
  isHigherLeagueTier,
} from './leagueTier';

describe('리그 단계', () => {
  it('한 단계 위와 아래를 찾는다', () => {
    expect(getUpperLeagueTier('GOLD')).toBe('PLATINUM');
    expect(getLowerLeagueTier('GOLD')).toBe('SILVER');
  });

  it('맨 위와 맨 아래 단계를 넘어가면 null이다', () => {
    expect(getUpperLeagueTier('DIAMOND')).toBeNull();
    expect(getLowerLeagueTier('SPROUT')).toBeNull();
  });

  it('같은 단계는 더 높은 단계로 보지 않는다', () => {
    expect(isHigherLeagueTier('PLATINUM', 'GOLD')).toBe(true);
    expect(isHigherLeagueTier('GOLD', 'GOLD')).toBe(false);
    expect(isHigherLeagueTier('SILVER', 'GOLD')).toBe(false);
  });
});
