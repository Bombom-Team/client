import type { LeagueTier } from '@/apis/league/league.api';

// 낮은 단계부터 높은 단계 순서. VIBRANIUM은 서버와 주고받는 값만 그대로 두고 화면에는 오로라로 보여 준다.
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

export interface LeagueTierColors {
  main: string;
  light: string;
  dark: string;
}

// 확정한 보석 배지의 색. 보석 그림과 단계별 무대 배경에 같은 색을 쓴다.
export const LEAGUE_TIER_COLORS: Record<LeagueTier, LeagueTierColors> = {
  SPROUT: { main: '#7CC94A', light: '#C8F0A2', dark: '#3E8A22' },
  SILVER: { main: '#AAB5C4', light: '#E9EEF4', dark: '#6D7889' },
  GOLD: { main: '#F4B526', light: '#FFE38A', dark: '#C7820C' },
  PLATINUM: { main: '#4C9CB0', light: '#C4EAF0', dark: '#1D5A6D' },
  EMERALD: { main: '#1FBF78', light: '#9BF0C6', dark: '#0D8A51' },
  RUBY: { main: '#EE3F5B', light: '#FFB3C0', dark: '#B81835' },
  VIBRANIUM: { main: '#7A62F5', light: '#D3CAFF', dark: '#3B2FB0' },
  DIAMOND: { main: '#36C9E3', light: '#C2F5FF', dark: '#168FAF' },
};
