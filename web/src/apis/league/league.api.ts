import { fetcher } from '@bombom/shared/apis';
import type { BomiLook } from '@/apis/bomi/bomi.api';
import type { components } from '@/types/openapi';

// TODO(랭킹 탭): 백엔드 배포 후 OpenAPI 타입으로 교체
export type LeagueTier =
  | 'SPROUT'
  | 'SILVER'
  | 'GOLD'
  | 'PLATINUM'
  | 'EMERALD'
  | 'RUBY'
  | 'VIBRANIUM'
  | 'DIAMOND';

// TODO(랭킹 탭): 백엔드 배포 후 OpenAPI 타입으로 교체
export type LeagueWeekday =
  | 'MONDAY'
  | 'TUESDAY'
  | 'WEDNESDAY'
  | 'THURSDAY'
  | 'FRIDAY'
  | 'SATURDAY'
  | 'SUNDAY';

// TODO(랭킹 탭): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface LeagueTierSummary {
  tier: LeagueTier;
  groupCount: number;
}

// TODO(랭킹 탭): 백엔드 배포 후 OpenAPI 타입으로 교체
// daysLeft는 오늘을 뺀 남은 일수라 일요일이면 0이다.
export interface GetLeaguesResponse {
  opened: boolean;
  startDate: string;
  endDate: string;
  daysLeft: number;
  tiers: LeagueTierSummary[];
}

export const getLeagues = async () => {
  return await fetcher.get<GetLeaguesResponse>({
    path: '/leagues',
  });
};

export interface GetLeagueGroupParams {
  tier: LeagueTier;
  groupNo: number;
}

// TODO(랭킹 탭): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface LeagueGroupMember {
  rank: number;
  nickname: string;
  score: number;
  petLevel: number | null;
  badges: components['schemas']['BadgesResponse'] | null;
  // TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
  // 리그 목록에 보여줄 회원의 봄이. 서버 배포 전에는 없고, 카탈로그 데이터 오류로 기본 모습을 만들 수 없으면 null이다.
  bomi?: BomiLook | null;
}

// TODO(랭킹 탭): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface GetLeagueGroupResponse {
  tier: LeagueTier;
  groupNo: number;
  promotionCount: number;
  demotionCount: number;
  members: LeagueGroupMember[];
}

export const getLeagueGroup = async ({
  tier,
  groupNo,
}: GetLeagueGroupParams) => {
  return await fetcher.get<GetLeagueGroupResponse>({
    path: `/leagues/${tier}/groups/${groupNo}`,
  });
};

// TODO(랭킹 탭): 백엔드 배포 후 OpenAPI 타입으로 교체
// xpToPromotion은 승급 구역에 들어가려면 더 모아야 하는 XP다. 이미 들었으면 0, 승급이 없는 다이아몬드면 null이다.
export interface LeagueRecord {
  tier: LeagueTier;
  groupNo: number;
  rank: number;
  score: number;
  xpToPromotion: number | null;
  readDays: LeagueWeekday[];
  keepWeeks: number;
  keepBonus: number;
}

// TODO(랭킹 탭): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface LeagueLastResult {
  result: 'PROMOTED' | 'STAYED' | 'DEMOTED';
  tier: LeagueTier;
  nextTier: LeagueTier;
  groupNo: number;
  // 지난주 이 단계의 조 수. 하나뿐이면 조 번호를 붙이지 않는다.
  groupCount: number;
  rank: number;
  score: number;
}

// TODO(랭킹 탭): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface GetMyLeagueResponse {
  record: LeagueRecord | null;
  lastResult: LeagueLastResult | null;
}

export const getMyLeague = async () => {
  return await fetcher.get<GetMyLeagueResponse>({
    path: '/leagues/me',
  });
};

export const postLeagueLastResultCheck = async () => {
  return await fetcher.post<never, never>({
    path: '/leagues/me/last-result/check',
  });
};
