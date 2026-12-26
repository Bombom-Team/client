import type { LeagueTier } from '@/apis/league/league.api';

// 낮은 단계부터 높은 단계 순서
export const LEAGUE_TIERS = [
  'SPROUT',
  'SILVER',
  'GOLD',
  'PLATINUM',
  'EMERALD',
  'RUBY',
  'VIBRANIUM',
  'DIAMOND',
] as const satisfies readonly LeagueTier[];

export const TOP_LEAGUE_TIER: LeagueTier = 'DIAMOND';

interface LeagueTierColors {
  main: string;
  light: string;
  dark: string;
}

// 확정한 보석 배지의 색. 보석 그림과 단계별 무대 배경에 같은 색을 쓴다.
export const LEAGUE_TIER_COLORS: Record<LeagueTier, LeagueTierColors> = {
  SPROUT: { main: '#7CC94A', light: '#C8F0A2', dark: '#3E8A22' },
  SILVER: { main: '#AAB5C4', light: '#E9EEF4', dark: '#6D7889' },
  GOLD: { main: '#F4B526', light: '#FFE38A', dark: '#C7820C' },
  PLATINUM: { main: '#7FA6DE', light: '#D7E6FA', dark: '#4769A6' },
  EMERALD: { main: '#1FBF78', light: '#9BF0C6', dark: '#0D8A51' },
  RUBY: { main: '#EE3F5B', light: '#FFB3C0', dark: '#B81835' },
  VIBRANIUM: { main: '#7B5CF0', light: '#CFC2FF', dark: '#4E33B8' },
  DIAMOND: { main: '#36C9E3', light: '#C2F5FF', dark: '#168FAF' },
};
