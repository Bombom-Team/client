import { LEAGUE_TIERS } from '@/constants/league';
import type { LeagueTier } from '@/apis/league/league.api';

// 낮은 단계가 0, 다이아몬드가 7이다.
export const getLeagueTierLevel = (tier: LeagueTier) =>
  LEAGUE_TIERS.indexOf(tier);

export const isHigherLeagueTier = (tier: LeagueTier, baseTier: LeagueTier) =>
  getLeagueTierLevel(tier) > getLeagueTierLevel(baseTier);

// 다이아몬드보다 높은 단계는 없어 null이다.
export const getUpperLeagueTier = (tier: LeagueTier): LeagueTier | null =>
  LEAGUE_TIERS[getLeagueTierLevel(tier) + 1] ?? null;

// 새싹보다 낮은 단계는 없어 null이다.
export const getLowerLeagueTier = (tier: LeagueTier): LeagueTier | null =>
  LEAGUE_TIERS[getLeagueTierLevel(tier) - 1] ?? null;
