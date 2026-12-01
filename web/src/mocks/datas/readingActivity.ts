const createRandom = (seed: number) => {
  let state = seed;

  return () => {
    state = (state * 16807) % 2147483647;

    return state / 2147483647;
  };
};

// 같은 연·월에는 항상 같은 값이 나오는 날짜별 읽은 글 수. 오늘 이후는 0.
export const getMockDailyReadCounts = (year: number, month: number) => {
  const random = createRandom(year * 100 + month);
  const today = new Date();
  const daysInMonth = new Date(year, month, 0).getDate();

  return Array.from({ length: daysInMonth }, (_, index) => {
    const date = new Date(year, month - 1, index + 1);
    const isRead = random() > 0.3;
    const readCount = Math.floor(random() * random() * 7) + 1;

    return date > today || !isRead ? 0 : readCount;
  });
};

export const getMockMonthlyReadCount = (year: number, month: number) => {
  return getMockDailyReadCounts(year, month).reduce(
    (total, readCount) => total + readCount,
    0,
  );
};

const MOCK_READING_RANKS = [38, 31, 24, 45, 18, 9];
const MOCK_STREAK_RANKS = [120, 140, 88, 163, 61, 34];
const MOCK_STREAK_DAYS = [5, 3, 9, 2, 12, 21];

const getMockRankHistory = (
  ranks: number[],
  getValue: (year: number, month: number, index: number) => number,
) => {
  const today = new Date();

  return ranks.map((rank, index) => {
    const period = new Date(
      today.getFullYear(),
      today.getMonth() - (ranks.length - index),
      1,
    );
    const year = period.getFullYear();
    const month = period.getMonth() + 1;
    const paddedMonth = String(month).padStart(2, '0');

    return {
      month: `${year}-${paddedMonth}`,
      label:
        year === today.getFullYear()
          ? `${month}월`
          : `${String(year % 100).padStart(2, '0')}.${paddedMonth}`,
      rank,
      value: getValue(year, month, index),
    };
  });
};

export const getMockReadingRankHistory = () =>
  getMockRankHistory(MOCK_READING_RANKS, getMockMonthlyReadCount);

export const getMockStreakRankHistory = () =>
  getMockRankHistory(
    MOCK_STREAK_RANKS,
    (_year, _month, index) => MOCK_STREAK_DAYS[index] ?? 0,
  );

const MOCK_CATEGORY_RATIOS = [
  { id: 1, name: '트렌드/라이프', ratio: 0.54 },
  { id: 2, name: 'IT/테크', ratio: 0.29 },
  { id: 3, name: '취미/자기개발', ratio: 0.13 },
  { id: 4, name: '지역/여행', ratio: 0.03 },
  { id: 5, name: '문화/예술', ratio: 0.01 },
];

export const getMockMonthlyCategoryStats = (year: number, month: number) => {
  const total = getMockMonthlyReadCount(year, month);
  let remainingCount = total;

  const categories = MOCK_CATEGORY_RATIOS.map(({ id, name, ratio }, index) => {
    const isLast = index === MOCK_CATEGORY_RATIOS.length - 1;
    const count = isLast
      ? remainingCount
      : Math.min(remainingCount, Math.max(1, Math.round(total * ratio)));
    remainingCount -= count;

    return {
      id,
      name,
      count,
      percent: total > 0 ? Math.round((count / total) * 100) : 0,
    };
  }).filter(({ count }) => count > 0);

  return { total, categories };
};

const MOCK_NEWSLETTER_RATIOS = [
  { newsletterId: 1, name: '뉴닉', ratio: 0.3 },
  { newsletterId: 2, name: '데일리바이트', ratio: 0.2 },
  { newsletterId: 3, name: '부딩', ratio: 0.12 },
];

export const getMockFrequentReadNewsletters = (
  year: number,
  month: number,
  limit: number,
) => {
  const total = getMockMonthlyReadCount(year, month);

  return MOCK_NEWSLETTER_RATIOS.slice(0, limit)
    .map(({ newsletterId, name, ratio }, index) => ({
      rank: index + 1,
      newsletterId,
      name,
      readCount: Math.round(total * ratio),
    }))
    .filter(({ readCount }) => readCount > 0);
};

const isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;

const formatMockDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

// 여러 상태가 고루 보이도록 날짜 위치로 정한다.
// 서버처럼 오늘이 주말이면 아직 안 읽어도 쉬는 날로 내려준다.
const getMockStreakDayStatus = (date: Date, daysAgo: number) => {
  if (isWeekend(date)) return 'REST';
  if (daysAgo === 0) return 'PENDING';
  if (daysAgo === 2) return 'NO_ARTICLE';
  if (daysAgo === 3) return 'SHIELD';
  if (daysAgo === 4) return 'MISSED';
  return 'READ';
};

// 오늘을 포함한 최근 days일의 연속 읽기 상태.
// 주말은 쉬는 날, 이틀 전 평일은 받은 아티클 없음, 사흘 전 평일은 보호막,
// 나흘 전 평일은 놓친 날, 평일인 오늘은 아직 안 읽음이다.
export const getMockRecentStreakDays = (days: number) => {
  const today = new Date();

  return Array.from({ length: days }, (_, index) => {
    const daysAgo = days - 1 - index;
    const date = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() - daysAgo,
    );

    return {
      date: formatMockDate(date),
      status: getMockStreakDayStatus(date, daysAgo),
    };
  });
};

// 놓친 날 이후로 읽은 날 수. 보호막·쉬는 날은 끊지 않고 세지도 않는다.
export const getMockRecentStreakCount = (
  streakDays: ReturnType<typeof getMockRecentStreakDays>,
) => {
  const lastMissedIndex = streakDays.findLastIndex(
    ({ status }) => status === 'MISSED',
  );

  return streakDays
    .slice(lastMissedIndex + 1)
    .filter(({ status }) => status === 'READ').length;
};

// 연속왕 순위·요약·Today 바가 같은 값을 보여 주도록 최근 연속 읽기 상태에서 센다.
export const getMockCurrentStreak = () =>
  getMockRecentStreakCount(getMockRecentStreakDays(7));

const MOCK_MONTHLY_SHIELD_LIMIT = 1;

// 보호막은 달마다 새로 받으므로 이번 달에 보호막을 쓴 날만큼 남은 개수를 줄인다.
export const getMockStreakShield = () => {
  const thisMonthDays = getMockRecentStreakDays(new Date().getDate());
  const usedCount = thisMonthDays.filter(
    ({ status }) => status === 'SHIELD',
  ).length;
  const remainingCount = Math.max(MOCK_MONTHLY_SHIELD_LIMIT - usedCount, 0);

  return {
    status: remainingCount > 0 ? 'AVAILABLE' : 'USED',
    remainingCount,
    monthlyLimit: MOCK_MONTHLY_SHIELD_LIMIT,
  };
};
