import { http, HttpResponse } from 'msw';
import { ENV } from '../../apis/env';
import { CUMULATIVE_CATEGORY_STATS } from '../datas/categoryStats';
import { getMockCategory } from '../datas/newsletterCategories';
import {
  getMockCurrentStreak,
  getMockDailyReadCounts,
  getMockFrequentReadNewsletters,
  getMockMonthlyCategoryStats,
  getMockMonthlyReadCount,
  getMockRecentStreakCount,
  getMockRecentStreakDays,
  getMockStreakShield,
  getMockReadingRankHistory,
  getMockStreakRankHistory,
} from '../datas/readingActivity';
import {
  getMockMonthlyRanking,
  getMockRookieRanking,
  getMockStreakRanking,
  getMockYearlyRanking,
} from '../datas/readingKingRanking';
import { TRENDY_NEWSLETTERS } from '../datas/trendyNewsLetter';
import type {
  GetMyChallengeSummaryResponse,
  GetMyOngoingChallengesResponse,
  GetMyCompletedChallengesResponse,
  getWarningVisibleResponse,
  PostWarningVisibleParams,
} from '@/apis/members/members.api';

const baseURL = ENV.baseUrl;

const getLimit = (request: Request) =>
  Number(new URL(request.url).searchParams.get('limit') ?? 10);

let warningSetting: getWarningVisibleResponse = { isVisible: true };

const MY_CHALLENGE_SUMMARY: GetMyChallengeSummaryResponse = {
  completedChallengeCount: 5,
  completionRank: {
    topPercent: 18,
    completionRate: 80,
  },
  attendanceRank: {
    topPercent: 7,
    averageAttendanceRate: 87,
  },
  medalRatio: {
    gold: 40,
    silver: 35,
    bronze: 25,
  },
};

const MY_ONGOING_CHALLENGES: GetMyOngoingChallengesResponse = {
  challenges: [
    {
      challengeId: 1,
      title: '뉴스레터 한달 읽기 챌린지',
      startDate: '2026-06-01',
      endDate: '2026-06-30',
      remainingDays: 13,
      progressRate: 57,
      myTeamRank: { rank: 2, totalMembers: 8 },
      teamRank: { rank: 5, totalTeams: 24 },
      myAttendanceComparison: { attendanceRate: 87, differencePoint: 12 },
      teamAttendanceComparison: {
        teamAttendanceRate: 74,
        differencePoint: -1,
      },
    },
  ],
};

const MY_COMPLETED_CHALLENGES_DATA: GetMyCompletedChallengesResponse['content'] =
  [
    {
      challengeId: 2,
      title: '봄봄 독서 챌린지 1기',
      startDate: '2026-03-01',
      endDate: '2026-03-31',
      attendanceRate: 93,
      grade: 'GOLD',
    },
    {
      challengeId: 3,
      title: '뉴스레터 완독 챌린지',
      startDate: '2026-04-01',
      endDate: '2026-04-30',
      attendanceRate: 76,
      grade: 'SILVER',
    },
    {
      challengeId: 4,
      title: '5월 습관 만들기 챌린지',
      startDate: '2026-05-01',
      endDate: '2026-05-31',
      attendanceRate: 61,
      grade: 'BRONZE',
    },
    {
      challengeId: 5,
      title: '6월 집중 독서 챌린지',
      startDate: '2026-06-01',
      endDate: '2026-06-30',
      attendanceRate: 32,
      grade: 'FAIL',
    },
    {
      challengeId: 6,
      title: '7월 여름 독서 챌린지',
      startDate: '2026-07-01',
      endDate: '2026-07-31',
      attendanceRate: 88,
      grade: 'GOLD',
    },
    {
      challengeId: 7,
      title: '8월 완독 챌린지',
      startDate: '2026-08-01',
      endDate: '2026-08-31',
      attendanceRate: 72,
      grade: 'SILVER',
    },
    {
      challengeId: 8,
      title: '가을 뉴스레터 챌린지',
      startDate: '2026-09-01',
      endDate: '2026-09-30',
      attendanceRate: 65,
      grade: 'BRONZE',
    },
    {
      challengeId: 9,
      title: '10월 독서 습관 챌린지',
      startDate: '2026-10-01',
      endDate: '2026-10-31',
      attendanceRate: 90,
      grade: 'GOLD',
    },
    {
      challengeId: 10,
      title: '연말 마무리 챌린지',
      startDate: '2026-11-01',
      endDate: '2026-11-30',
      attendanceRate: 55,
      grade: 'BRONZE',
    },
  ];

export const membersHandlers = [
  http.get(`${baseURL}/members/me`, () => {
    return HttpResponse.json({
      id: 1,
      email: 'mock@example.com',
      nickname: 'mock-user',
      gender: 'NONE',
      // 이 줄을 지우면 연령별 뉴스레터 순위의 생년월일 등록 안내를 확인할 수 있다.
      birthDate: '1998-03-02',
      preferredLocale: 'ko',
    });
  }),

  http.get(`${baseURL}/members/me/profile`, () => {
    return HttpResponse.json({
      id: 1,
      email: 'mock@example.com',
      nickname: 'mock-user',
      preferredLocale: 'ko',
    });
  }),

  http.get(`${baseURL}/members/me/warning/near-capacity`, () => {
    return HttpResponse.json(warningSetting);
  }),

  http.post(
    `${baseURL}/members/me/warning/near-capacity`,
    async ({ request }) => {
      const { isVisible } = (await request.json()) as PostWarningVisibleParams;
      warningSetting = { isVisible: isVisible ?? warningSetting.isVisible };
      return new HttpResponse(null, { status: 204 });
    },
  ),

  http.get(`${baseURL}/members/me/category-stats`, ({ request }) => {
    const url = new URL(request.url);
    const year = url.searchParams.get('year');
    const month = url.searchParams.get('month');

    const language = url.searchParams.get('language');
    const stats =
      year && month
        ? getMockMonthlyCategoryStats(Number(year), Number(month))
        : CUMULATIVE_CATEGORY_STATS;

    return HttpResponse.json({
      ...stats,
      categories: stats.categories.map((category) => ({
        ...category,
        ...getMockCategory(category.name, language),
      })),
    });
  }),

  http.get(`${baseURL}/members/me/rank`, () => {
    const streakRankHistory = getMockStreakRankHistory();
    const readingRankHistory = getMockReadingRankHistory();

    return HttpResponse.json({
      cards: [
        {
          type: 'streak',
          currentRank: streakRankHistory.at(-1)?.rank,
          rankHistory: streakRankHistory,
          value: getMockCurrentStreak(),
        },
        {
          type: 'reading',
          currentRank: readingRankHistory.at(-1)?.rank,
          rankHistory: readingRankHistory,
          value: 248,
        },
      ],
    });
  }),

  http.get(`${baseURL}/members/me/subscriptions`, () => {
    const subscribedNewsletters = TRENDY_NEWSLETTERS.slice(0, 5).map(
      (newsletter, index) => {
        // 테스트를 위해 다양한 상태를 반환하도록 설정
        let status = 'SUBSCRIBED';
        if (index === 1) status = 'UNSUBSCRIBING';
        if (index === 2) status = 'UNSUBSCRIBE_FAILED';

        return {
          subscriptionId: index + 100, // 고유 ID 부여
          newsletterId: newsletter.newsletterId,
          name: newsletter.name,
          imageUrl: newsletter.imageUrl,
          description: newsletter.description,
          category: newsletter.category,
          // index 3번만 취소 링크가 없어 봄봄에서 취소할 수 없는 경우를 재현한다
          unsubscribeUrl:
            index === 3
              ? undefined
              : `https://example.com/unsubscribe/${newsletter.newsletterId}`,
          status,
          // index 4번은 휴재 중인 뉴스레터. 폐간(DISCONTINUED)은 서버가 목록에서 제외한다
          newsletterPublicationStatus: index === 4 ? 'SUSPENDED' : 'ACTIVE',
          newsletterSource: 'EXTERNAL',
        };
      },
    );

    return HttpResponse.json(subscribedNewsletters);
  }),

  http.post(
    `${baseURL}/members/me/subscriptions/:subscriptionId/unsubscribe`,
    () => {
      // 204 No Content 반환
      return new HttpResponse(null, { status: 204 });
    },
  ),

  http.get(`${baseURL}/members/me/reading/month/rank`, ({ request }) =>
    HttpResponse.json(getMockMonthlyRanking(getLimit(request))),
  ),

  http.get(`${baseURL}/members/me/reading/streak/rank`, ({ request }) =>
    HttpResponse.json(getMockStreakRanking(getLimit(request))),
  ),

  http.get(`${baseURL}/members/me/reading/rookie/rank`, ({ request }) =>
    HttpResponse.json(getMockRookieRanking(getLimit(request))),
  ),

  http.get(`${baseURL}/members/me/reading/year/rank`, ({ request }) =>
    HttpResponse.json(getMockYearlyRanking(getLimit(request))),
  ),

  http.get(`${baseURL}/members/me/reading/streak/recent`, ({ request }) => {
    const url = new URL(request.url);
    const days = Number(url.searchParams.get('days') ?? 7);
    const streakDays = getMockRecentStreakDays(days);

    return HttpResponse.json({
      dayCount: getMockRecentStreakCount(streakDays),
      streakShield: getMockStreakShield(),
      days: streakDays,
    });
  }),

  http.get(`${baseURL}/members/me/reading/streak/rank/me`, () => {
    return HttpResponse.json({
      rank: 87,
      nickname: '뉴스레터읽는봄봄이',
      dayCount: getMockCurrentStreak(),
      leagueTier: 'GOLD',
      badges: {
        challenge: {
          name: '뉴스레터 한달 읽기',
          generation: 1,
          grade: 'BRONZE',
        },
        monthlyRanking: {
          grade: 'GOLD',
          year: 2026,
          month: 6,
        },
        streak: {
          tier: 'THIRTY',
        },
      },
      streakShield: getMockStreakShield(),
    });
  }),

  http.get(`${baseURL}/members/me/reading/month/rank/me`, () => {
    const today = new Date();

    return HttpResponse.json({
      rank: 12,
      nickname: '뉴스레터읽는봄봄이',
      monthlyReadCount: getMockMonthlyReadCount(
        today.getFullYear(),
        today.getMonth() + 1,
      ),
      nextRankDifference: 2,
      leagueTier: 'GOLD',
      badges: {
        challenge: {
          name: '뉴스레터 한달 읽기',
          generation: 1,
          grade: 'BRONZE',
        },
        monthlyRanking: {
          grade: 'GOLD',
          year: 2026,
          month: 6,
        },
        streak: {
          tier: 'THIRTY',
        },
      },
    });
  }),

  http.get(`${baseURL}/members/me/join-days`, () => {
    return HttpResponse.json({
      daysSinceJoined: 141,
      joinedAt: '2026-01-28',
    });
  }),

  http.get(`${baseURL}/members/me/reading/dashboard`, ({ request }) => {
    const url = new URL(request.url);
    const year = Number(url.searchParams.get('year'));
    const month = Number(url.searchParams.get('month'));
    const limit = Number(url.searchParams.get('limit'));
    const previous = new Date(year, month - 2, 1);
    const readArticleCount = getMockMonthlyReadCount(year, month);
    const previousReadArticleCount = getMockMonthlyReadCount(
      previous.getFullYear(),
      previous.getMonth() + 1,
    );
    const readArticleChangeRate =
      previousReadArticleCount > 0
        ? ((readArticleCount - previousReadArticleCount) /
            previousReadArticleCount) *
          100
        : 0;

    return HttpResponse.json({
      readArticleCount,
      readArticleChangeRate,
      readArticleChangeDirection:
        readArticleChangeRate > 0
          ? 'UP'
          : readArticleChangeRate < 0
            ? 'DOWN'
            : 'SAME',
      bookmarkCount: Math.round(readArticleCount * 0.1),
      frequentReadNewsletters: getMockFrequentReadNewsletters(
        year,
        month,
        limit,
      ),
    });
  }),

  http.get(`${baseURL}/members/me/reading/calendar`, ({ request }) => {
    const url = new URL(request.url);
    const year = Number(url.searchParams.get('year'));
    const month = Number(url.searchParams.get('month'));

    const days = getMockDailyReadCounts(year, month).map(
      (readCount, index) => ({
        date: `${year}-${String(month).padStart(2, '0')}-${String(index + 1).padStart(2, '0')}`,
        read: readCount > 0,
        readCount,
      }),
    );

    return HttpResponse.json(days);
  }),

  http.get(`${baseURL}/members/me/challenges/summary`, () => {
    return HttpResponse.json(MY_CHALLENGE_SUMMARY);
  }),

  http.get(`${baseURL}/members/me/challenges/ongoing`, () => {
    return HttpResponse.json(MY_ONGOING_CHALLENGES);
  }),

  http.get(`${baseURL}/members/me/challenges/completed`, ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') ?? '0', 10);
    const size = parseInt(url.searchParams.get('size') ?? '20', 10);

    const total = MY_COMPLETED_CHALLENGES_DATA.length;
    const totalPages = Math.ceil(total / size);
    const start = page * size;
    const content = MY_COMPLETED_CHALLENGES_DATA.slice(start, start + size);

    const response: GetMyCompletedChallengesResponse = {
      totalElements: total,
      totalPages,
      first: page === 0,
      last: page >= totalPages - 1,
      size,
      content,
    };

    return HttpResponse.json(response);
  }),
];
