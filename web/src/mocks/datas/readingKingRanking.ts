import type { BomiLook } from '@/apis/bomi/bomi.api';
import type { LeagueTier } from '@/apis/league/league.api';
import type {
  GetRookieReadingRankResponse,
  GetYearlyReadingRankResponse,
  MonthlyReadingRankItem,
  RookieReadingRankItem,
  StreakReadingRankItem,
  YearlyReadingRankItem,
} from '@/apis/members/members.api';
import type { Badges } from '@/types/badges';

// 순위에 따라 돌아가며 붙이는 배지. 하나도 없는 회원도 섞여 있다.
const BADGE_SAMPLES: Badges[] = [
  {
    monthlyRanking: { grade: 'GOLD', year: 2026, month: 11 },
    challenge: { name: '뉴스레터 한달 읽기', generation: 1, grade: 'GOLD' },
    streak: { tier: 'HUNDRED' },
  },
  {
    challenge: { name: '뉴스레터 한달 읽기', generation: 1, grade: 'SILVER' },
    streak: { tier: 'THIRTY' },
  },
  { monthlyRanking: { grade: 'BRONZE', year: 2026, month: 11 } },
  { streak: { tier: 'FIFTEEN' } },
  null,
];

const LEAGUE_TIER_SAMPLES: (LeagueTier | null)[] = [
  'DIAMOND',
  'DIAMOND',
  'VIBRANIUM',
  'RUBY',
  'EMERALD',
  'PLATINUM',
  'GOLD',
  'SILVER',
  'SPROUT',
  null,
];

// 봄이 꾸미기 목업(handlers/bomi.ts)의 아이템 id. 꾸민 적 없는 회원(null)도 섞어 둔다.
const BOMI_SAMPLES: (BomiLook | null)[] = [
  {
    pose: 'STANDING',
    items: {
      hair: 1,
      face: 4,
      top: 5,
      bottom: 6,
      shoes: 7,
      head: null,
      neck: 9,
      back: 10,
    },
  },
  {
    pose: 'STANDING',
    items: {
      hair: 2,
      face: 4,
      top: 5,
      bottom: 6,
      shoes: 7,
      head: null,
      neck: null,
      back: null,
    },
  },
  {
    pose: 'BOMBOM',
    items: {
      hair: 1,
      face: 3,
      top: 5,
      bottom: 6,
      shoes: 7,
      head: null,
      neck: 9,
      back: null,
    },
  },
  {
    pose: 'STANDING',
    items: {
      hair: 1,
      face: 4,
      top: 5,
      bottom: 6,
      shoes: 7,
      head: 8,
      neck: null,
      back: null,
    },
  },
  null,
  {
    pose: 'BOMBOM',
    items: {
      hair: 2,
      face: 3,
      top: 5,
      bottom: 6,
      shoes: 7,
      head: null,
      neck: null,
      back: 10,
    },
  },
];

const RANK_CHANGE_SAMPLES = [0, 1, -1, 0, 2, -1, 0, 3, 0, -2];

const getSample = <T>(samples: T[], index: number) =>
  samples[index % samples.length] as T;

const getMember = (index: number) => ({
  rank: index + 1,
  leagueTier: getSample(LEAGUE_TIER_SAMPLES, index),
  badges: getSample(BADGE_SAMPLES, index),
  bomi: getSample(BOMI_SAMPLES, index),
});

const getMovement = (index: number, isNew = false) => ({
  rankChange: isNew ? null : getSample(RANK_CHANGE_SAMPLES, index),
  isNew,
});

const MONTHLY_READ_COUNTS: [string, number][] = [
  ['독서왕김씨', 127],
  ['뉴스레터마스터', 98],
  ['아침독서', 85],
  ['정보수집가', 72],
  ['출근길리더', 66],
  ['모닝커피', 61],
  ['활자중독', 57],
  ['주말정독', 52],
  ['밤의서재', 49],
  ['한줄요약', 45],
  ['책읽는고래', 42],
  ['새벽독서', 40],
  ['매일한편', 37],
  ['읽는사람', 35],
  ['지하철독서', 33],
  ['점심산책', 31],
  ['오후세시', 28],
  ['뉴스레터광', 27],
  ['기록하는밤', 25],
  ['차한잔', 24],
];

const STREAK_DAY_COUNTS: [string, number][] = [
  ['꾸준함의신', 128],
  ['아침독서', 97],
  ['독서왕김씨', 81],
  ['한줄요약', 64],
  ['모닝커피', 52],
  ['출근전10분', 41],
  ['활자중독', 30],
  ['mock-user', 23],
  ['밤의서재', 19],
  ['주말정독', 15],
  ['정독러', 14],
  ['작은서재', 13],
  ['라떼한잔', 12],
  ['토요독서', 11],
  ['구독부자', 10],
  ['쉼표', 9],
  ['짧은글', 9],
  ['아침신문', 8],
  ['느린독자', 8],
  ['책갈피', 7],
];

// [닉네임, 가입 며칠째, 읽은 수]
const ROOKIE_READ_COUNTS: [string, number, number][] = [
  ['새벽세시', 47, 68],
  ['오늘부터독서', 33, 52],
  ['느긋한독자', 58, 44],
  ['뉴린이', 21, 37],
  ['책갈피', 9, 24],
  ['첫구독', 5, 11],
  ['오늘의한줄', 14, 9],
  ['출근길초보', 3, 6],
];

// [닉네임, 읽은 수, 가장 높았던 달 순위, 그 순위를 한 달들]
const YEARLY_READ_COUNTS: [string, number, number, number[]][] = [
  ['책읽는고래', 1279, 1, [6]],
  ['아침햇살', 916, 1, [7, 9, 10, 11]],
  ['활자수집가', 788, 2, [6]],
  ['새벽독서', 761, 3, [10, 11]],
  ['매일한편', 711, 2, [9, 11]],
  ['읽는사람', 680, 9, [6]],
  ['지하철독서', 645, 6, [6]],
  ['점심산책', 644, 2, [7]],
  ['오후세시', 627, 8, [7, 9, 11]],
  ['뉴스레터광', 626, 2, [8]],
];

const MONTHLY_REFRESH_INTERVAL_MS = 1000 * 60 * 10;

export const getMockMonthlyRanking = (limit: number) => {
  const now = Date.now();
  const updatedAt = now - (now % MONTHLY_REFRESH_INTERVAL_MS);
  const data: MonthlyReadingRankItem[] = MONTHLY_READ_COUNTS.slice(
    0,
    limit,
  ).map(([nickname, monthlyReadCount], index) => {
    const { badges, ...member } = getMember(index);
    return {
      ...member,
      ...getMovement(index),
      nickname,
      monthlyReadCount,
      badges: badges ?? undefined,
    };
  });

  return {
    rankingUpdatedAt: new Date(updatedAt).toISOString(),
    nextRefreshAt: new Date(
      updatedAt + MONTHLY_REFRESH_INTERVAL_MS,
    ).toISOString(),
    serverTime: new Date(now).toISOString(),
    data,
  };
};

export const getMockStreakRanking = (limit: number) => {
  const now = new Date().toISOString();
  const data: StreakReadingRankItem[] = STREAK_DAY_COUNTS.slice(0, limit).map(
    ([nickname, dayCount], index) => {
      const { badges, ...member } = getMember(index);
      return {
        ...member,
        ...getMovement(index, index === 9),
        nickname,
        dayCount,
        badges: badges ?? undefined,
      };
    },
  );

  return {
    rankingUpdatedAt: now,
    nextRefreshAt: now,
    serverTime: now,
    data,
  };
};

export const getMockRookieRanking = (
  limit: number,
): GetRookieReadingRankResponse => ({
  data: ROOKIE_READ_COUNTS.slice(0, limit).map(
    ([nickname, joinedDays, readCount], index): RookieReadingRankItem => ({
      ...getMember(index),
      ...getMovement(index, index === 5 || index === 7),
      nickname,
      readCount,
      joinedDays,
    }),
  ),
});

export const getMockYearlyRanking = (
  limit: number,
): GetYearlyReadingRankResponse => ({
  year: 2026,
  baseDate: '2026-12-13',
  isClosed: false,
  readerCount: 1556,
  readCount: 65471,
  data: YEARLY_READ_COUNTS.slice(0, limit).map(
    ([nickname, readCount, rank, months], index): YearlyReadingRankItem => ({
      ...getMember(index),
      nickname,
      readCount,
      bestMonthlyRank: { rank, months },
    }),
  ),
});
