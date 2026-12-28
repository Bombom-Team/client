import { fetcher } from '@bombom/shared/apis';
import type { LeagueTier } from '../league/league.api';
import type { BomiLook } from '@/apis/bomi/bomi.api';
import type { components, operations } from '@/types/openapi';

type GetUserInfoResponse = components['schemas']['MemberInfoResponse'];

export const getUserInfo = async () => {
  return await fetcher.get<GetUserInfoResponse>({
    path: '/members/me',
  });
};

export type GetUserProfileResponse =
  components['schemas']['MemberProfileResponse'];

export const getUserProfile = async () => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3000);

  try {
    return await fetcher.get<GetUserProfileResponse>({
      path: '/members/me/profile',
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeoutId);
  }
};

// TODO(랭킹 탭): 백엔드 배포 후 OpenAPI 타입으로 교체
// 어제 23시 59분 순위와 견준 변동. 견줄 순위가 없으면 rankChange가 null이고, 어제 순위에 없었으면 isNew가 true다.
interface RankMovement {
  rankChange: number | null;
  isNew: boolean;
}

// TODO(랭킹 탭): 백엔드 배포 후 OpenAPI 타입으로 교체
// 리그에 참여하지 않은 회원은 leagueTier가 null이다.
interface RankedMemberLeague {
  leagueTier: LeagueTier | null;
}

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
// 랭킹에 보여줄 회원의 봄이. 꾸민 적 없는 회원은 서버가 기본 모습으로 채운다.
// 서버 배포 전에는 없고, 카탈로그 데이터 오류로 기본 모습을 만들 수 없으면 null이다.
interface RankedMemberBomi {
  bomi?: BomiLook | null;
}

export type MonthlyReadingRankItem = Omit<
  components['schemas']['MonthlyReadingRankResponse'],
  'rankChange' | 'leagueTier' | 'bomi'
> &
  RankMovement &
  RankedMemberLeague &
  RankedMemberBomi;

export type GetMonthlyReadingRankResponse = Omit<
  components['schemas']['MonthlyReadingRankingResponse'],
  'data'
> & { data: MonthlyReadingRankItem[] };
export type GetMonthlyReadingRankParams =
  operations['getMonthlyReadingRank']['parameters']['query'];

export const getMonthlyReadingRank = async (
  params: GetMonthlyReadingRankParams,
) => {
  return await fetcher.get<GetMonthlyReadingRankResponse>({
    path: '/members/me/reading/month/rank',
    query: params,
  });
};

export type GetMyMonthlyReadingRankResponse =
  components['schemas']['MemberMonthlyReadingRankResponse'] &
    RankedMemberLeague;

export const getMyMonthlyReadingRank = async () => {
  return await fetcher.get<GetMyMonthlyReadingRankResponse>({
    path: '/members/me/reading/month/rank/me',
  });
};

export type StreakReadingRankItem = Omit<
  components['schemas']['ContinueReadingRankResponse'],
  'rankChange' | 'leagueTier' | 'bomi'
> &
  RankMovement &
  RankedMemberLeague &
  RankedMemberBomi;

export type GetStreakReadingRankResponse = Omit<
  components['schemas']['ContinueReadingRankingResponse'],
  'data'
> & { data: StreakReadingRankItem[] };

export type GetStreakReadingRankParams = {
  limit: number;
};

export const getStreakReadingRank = async (
  params: GetStreakReadingRankParams,
) => {
  return await fetcher.get<GetStreakReadingRankResponse>({
    path: '/members/me/reading/streak/rank',
    query: params,
  });
};

export type GetMyStreakReadingRankResponse =
  components['schemas']['MemberContinueReadingRankResponse'] &
    RankedMemberLeague;

export const getMyStreakReadingRank = async () => {
  return await fetcher.get<GetMyStreakReadingRankResponse>({
    path: '/members/me/reading/streak/rank/me',
  });
};

export type GetRookieReadingRankParams = {
  limit: number;
};

// TODO(랭킹 탭): 백엔드 배포 후 OpenAPI 타입으로 교체
// joinedDays는 가입한 날을 1로 센다.
export interface RookieReadingRankItem
  extends RankMovement,
    RankedMemberLeague,
    RankedMemberBomi {
  nickname: string;
  rank: number;
  readCount: number;
  joinedDays: number;
  badges: components['schemas']['BadgesResponse'] | null;
}

// TODO(랭킹 탭): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface GetRookieReadingRankResponse {
  data: RookieReadingRankItem[];
}

export const getRookieReadingRank = async (
  params: GetRookieReadingRankParams,
) => {
  return await fetcher.get<GetRookieReadingRankResponse>({
    path: '/members/me/reading/rookie/rank',
    query: params,
  });
};

export type GetYearlyReadingRankParams = {
  limit: number;
};

// TODO(랭킹 탭): 백엔드 배포 후 OpenAPI 타입으로 교체
// 그 해 이달의 독서왕에서 거둔 가장 높은 순위와 그 순위를 한 달들(이른 달부터)
export interface BestMonthlyRank {
  rank: number;
  months: number[];
}

// TODO(랭킹 탭): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface YearlyReadingRankItem
  extends RankedMemberLeague,
    RankedMemberBomi {
  nickname: string;
  rank: number;
  readCount: number;
  bestMonthlyRank: BestMonthlyRank | null;
  badges: components['schemas']['BadgesResponse'] | null;
}

// TODO(랭킹 탭): 백엔드 배포 후 OpenAPI 타입으로 교체
// 1월에는 아직 읽은 기록이 적어 지난해의 확정 순위(isClosed)를 준다.
export interface GetYearlyReadingRankResponse {
  year: number;
  baseDate: string;
  isClosed: boolean;
  readerCount: number;
  readCount: number;
  data: YearlyReadingRankItem[];
}

export const getYearlyReadingRank = async (
  params: GetYearlyReadingRankParams,
) => {
  return await fetcher.get<GetYearlyReadingRankResponse>({
    path: '/members/me/reading/year/rank',
    query: params,
  });
};

// TODO(BOM-1318): 백엔드 배포(BOM-1327) 후 OpenAPI 타입으로 교체
// fetcher의 query 타입에 맞추려고 interface 대신 type으로 선언한다.
export type GetRecentStreakParams = {
  days: number;
};

// TODO(BOM-1318): 백엔드 배포(BOM-1327) 후 OpenAPI 타입으로 교체
export type RecentStreakDayStatus =
  | 'READ'
  | 'PENDING'
  | 'BEFORE_JOIN'
  | 'SHIELD'
  | 'REST'
  | 'NO_ARTICLE'
  | 'MISSED';

// TODO(BOM-1318): 백엔드 배포(BOM-1327) 후 OpenAPI 타입으로 교체
export interface GetRecentStreakResponse {
  dayCount: number;
  streakShield: components['schemas']['StreakShieldResponse'];
  days: {
    date: string;
    status: RecentStreakDayStatus;
  }[];
}

export const getRecentStreak = async (params: GetRecentStreakParams) => {
  return await fetcher.get<GetRecentStreakResponse>({
    path: '/members/me/reading/streak/recent',
    query: params,
  });
};

type RankCardResponse = components['schemas']['RankCardResponse'];

// TODO(BOM-1318): 백엔드 배포(BOM-1327) 후 OpenAPI 타입으로 교체
// value는 그 달의 읽은 글 수(reading)·다음 달 1일 0시 기준 연속 일수(streak)다.
export interface RankHistoryWithValue {
  month: string;
  label: string;
  rank: number;
  value: number;
}

// TODO(BOM-1318): 백엔드 배포(BOM-1327) 후 OpenAPI 타입으로 교체
export interface GetRankSummaryResponse {
  cards: (Omit<RankCardResponse, 'rankHistory'> & {
    rankHistory: RankHistoryWithValue[];
  })[];
}
export type GetRankSummaryParams = NonNullable<
  operations['getRankSummary']['parameters']['query']
>;

export const getRankSummary = async (params: GetRankSummaryParams = {}) => {
  return await fetcher.get<GetRankSummaryResponse>({
    path: '/members/me/rank',
    query: params,
  });
};

export type CategoryStatsResponse =
  components['schemas']['CategoryStatsResponse'];
export type GetCategoryStatsParams =
  operations['getCategoryStats']['parameters']['query'];

export const getCategoryStats = async (params: GetCategoryStatsParams) => {
  return await fetcher.get<CategoryStatsResponse>({
    path: '/members/me/category-stats',
    query: params,
  });
};

export type PatchMembersInfoParams =
  components['schemas']['MemberInfoUpdateRequest'];

export const patchMemberInfo = async (params: PatchMembersInfoParams) => {
  return await fetcher.patch<PatchMembersInfoParams, never>({
    path: '/members/me',
    body: params,
  });
};

export type SubscribedNewsletterResponse =
  components['schemas']['SubscribedNewsletterResponse'];
export type GetMySubscriptionsResponse = SubscribedNewsletterResponse[];

export type GetMySubscriptionsParams = NonNullable<
  operations['getSubscribedNewsletters']['parameters']['query']
>;

export const getMySubscriptions = async (params: GetMySubscriptionsParams) => {
  return await fetcher.get<GetMySubscriptionsResponse>({
    path: '/members/me/subscriptions',
    query: params,
  });
};

export type PostNewsletterUnsubscribeParams =
  operations['unsubscribe']['parameters']['path'];

export const postNewsletterUnsubscribe = async ({
  subscriptionId,
}: PostNewsletterUnsubscribeParams) => {
  return await fetcher.post<never, never>({
    path: `/members/me/subscriptions/${subscriptionId}/unsubscribe`,
  });
};

export type getWarningVisibleResponse =
  components['schemas']['WarningSettingResponse'];

export const getWarningVisible = async () => {
  return await fetcher.get<getWarningVisibleResponse>({
    path: '/members/me/warning/near-capacity',
  });
};

export type PostWarningVisibleParams =
  components['schemas']['UpdateWarningSettingRequest'];

export const postWarningVisible = async ({
  isVisible,
}: PostWarningVisibleParams) => {
  return await fetcher.post({
    path: `/members/me/warning/near-capacity`,
    body: { isVisible },
  });
};

export type GetMyChallengeSummaryResponse =
  components['schemas']['MyChallengeSummaryResponse'];

export const getMyChallengeSummary = async () => {
  return await fetcher.get<GetMyChallengeSummaryResponse>({
    path: '/members/me/challenges/summary',
  });
};

export type MyOngoingChallenge =
  components['schemas']['MyOngoingChallengeResponse'];

export type GetMyOngoingChallengesResponse =
  components['schemas']['MyOngoingChallengesResponse'];

export const getMyOngoingChallenges = async () => {
  return await fetcher.get<GetMyOngoingChallengesResponse>({
    path: '/members/me/challenges/ongoing',
  });
};

export type MyCompletedChallenge =
  components['schemas']['CompletedChallengeResponse'];

export type GetMyCompletedChallengesParams = components['schemas']['Pageable'];

export type GetMyCompletedChallengesResponse =
  components['schemas']['PageCompletedChallengeResponse'];

export const getMyCompletedChallenges = async (
  params?: GetMyCompletedChallengesParams,
) => {
  return await fetcher.get<GetMyCompletedChallengesResponse>({
    path: '/members/me/challenges/completed',
    query: params,
  });
};
