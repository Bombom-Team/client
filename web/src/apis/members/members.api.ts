import { fetcher } from '@bombom/shared/apis';
import type { components, operations } from '@/types/openapi';

type GetUserInfoResponse = components['schemas']['MemberInfoResponse'];

export const getUserInfo = async () => {
  return await fetcher.get<GetUserInfoResponse>({
    path: '/members/me',
  });
};

// TODO(BOM-1253): 백엔드 배포 후 OpenAPI 타입으로 교체
export type GetUserProfileResponse =
  components['schemas']['MemberProfileResponse'] & {
    preferredLocale?: 'ko' | 'en';
  };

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

export type GetMonthlyReadingRankResponse =
  components['schemas']['MonthlyReadingRankingResponse'];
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
  components['schemas']['MemberMonthlyReadingRankResponse'];

export const getMyMonthlyReadingRank = async () => {
  return await fetcher.get<GetMyMonthlyReadingRankResponse>({
    path: '/members/me/reading/month/rank/me',
  });
};

export type StreakReadingRankItem =
  components['schemas']['ContinueReadingRankResponse'];

export type GetStreakReadingRankResponse =
  components['schemas']['ContinueReadingRankingResponse'];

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
  components['schemas']['MemberContinueReadingRankResponse'];

export const getMyStreakReadingRank = async () => {
  return await fetcher.get<GetMyStreakReadingRankResponse>({
    path: '/members/me/reading/streak/rank/me',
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
