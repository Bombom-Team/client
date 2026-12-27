import { ApiError } from '@bombom/shared/apis';
import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import {
  getCategoryStats,
  getRankSummary,
  getMonthlyReadingRank,
  getMyMonthlyReadingRank,
  getStreakReadingRank,
  getMyStreakReadingRank,
  getRookieReadingRank,
  getYearlyReadingRank,
  getRecentStreak,
  getUserInfo,
  getMySubscriptions,
  getUserProfile,
  getWarningVisible,
  getMyChallengeSummary,
  getMyOngoingChallenges,
  getMyCompletedChallenges,
  type GetMonthlyReadingRankParams,
  type GetRankSummaryParams,
  type GetStreakReadingRankParams,
  type GetRookieReadingRankParams,
  type GetYearlyReadingRankParams,
  type GetRecentStreakParams,
  type GetCategoryStatsParams,
  type GetMyCompletedChallengesParams,
  type GetMySubscriptionsParams,
} from './members.api';

const getCurrentCategoryStatsParams = (): GetCategoryStatsParams => {
  const now = new Date();

  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
  };
};

export const membersQueries = {
  me: () =>
    queryOptions({
      queryKey: ['members', 'me'],
      queryFn: getUserInfo,
    }),

  userProfile: () =>
    queryOptions({
      queryKey: ['members', 'me', 'profile'],
      queryFn: getUserProfile,
      retry: (failureCount, error) => {
        if (error instanceof ApiError && [401, 403, 404].includes(error.status))
          return false;
        return failureCount < 1;
      },
      retryDelay: 300,
      retryOnMount: false,
      staleTime: 5 * 60 * 1000, // 5분
      refetchOnWindowFocus: false, // 탭 이동해도 안 튀게
    }),

  monthlyReadingRank: (params: GetMonthlyReadingRankParams) =>
    queryOptions({
      queryKey: ['members', 'me', 'reading', 'month', 'rank', params],
      queryFn: () => getMonthlyReadingRank(params),
    }),

  myMonthlyReadingRank: () =>
    queryOptions({
      queryKey: ['members', 'me', 'reading', 'month', 'rank', 'me'],
      queryFn: () => getMyMonthlyReadingRank(),
    }),

  streakReadingRank: (params: GetStreakReadingRankParams) =>
    queryOptions({
      queryKey: ['members', 'me', 'reading', 'streak', 'rank', params],
      queryFn: () => getStreakReadingRank(params),
    }),

  myStreakReadingRank: () =>
    queryOptions({
      queryKey: ['members', 'me', 'reading', 'streak', 'rank', 'me'],
      queryFn: () => getMyStreakReadingRank(),
    }),

  rookieReadingRank: (params: GetRookieReadingRankParams) =>
    queryOptions({
      queryKey: ['members', 'me', 'reading', 'rookie', 'rank', params],
      queryFn: () => getRookieReadingRank(params),
    }),

  yearlyReadingRank: (params: GetYearlyReadingRankParams) =>
    queryOptions({
      queryKey: ['members', 'me', 'reading', 'year', 'rank', params],
      queryFn: () => getYearlyReadingRank(params),
    }),

  recentStreak: (params: GetRecentStreakParams) =>
    queryOptions({
      queryKey: ['members', 'me', 'reading', 'streak', 'recent', params],
      queryFn: () => getRecentStreak(params),
    }),

  rankSummary: (params: GetRankSummaryParams = {}) =>
    queryOptions({
      queryKey: ['mypage', 'rank', params],
      queryFn: () => getRankSummary(params),
    }),

  categoryStats: (
    params: GetCategoryStatsParams = getCurrentCategoryStatsParams(),
  ) =>
    queryOptions({
      queryKey: ['mypage', 'category-stats', params],
      queryFn: () => getCategoryStats(params),
    }),

  mySubscriptions: {
    all: () => ['members', 'me', 'subscriptions'] as const,
    list: (params: GetMySubscriptionsParams) =>
      queryOptions({
        queryKey: [...membersQueries.mySubscriptions.all(), params],
        queryFn: () => getMySubscriptions(params),
      }),
  },

  warningVisibleStatus: () =>
    queryOptions({
      queryKey: ['members', 'me', 'warning', 'near-capacity'],
      queryFn: () => getWarningVisible(),
    }),

  myChallengeSummary: () =>
    queryOptions({
      queryKey: ['members', 'me', 'challenges', 'summary'],
      queryFn: getMyChallengeSummary,
    }),

  myOngoingChallenges: () =>
    queryOptions({
      queryKey: ['members', 'me', 'challenges', 'ongoing'],
      queryFn: getMyOngoingChallenges,
    }),

  infiniteMyCompletedChallenges: (
    params?: Omit<GetMyCompletedChallengesParams, 'page'>,
  ) =>
    infiniteQueryOptions({
      queryKey: [
        'members',
        'me',
        'challenges',
        'completed',
        'infinite',
        params,
      ],
      queryFn: ({ pageParam }) =>
        getMyCompletedChallenges({ ...params, page: pageParam }),
      getNextPageParam: (lastPage, _, lastPageParam) => {
        if (!lastPage || lastPage.last) return undefined;
        return (lastPageParam as number) + 1;
      },
      initialPageParam: 0,
    }),
};
