import type { MemberViewMonth, ViewMonth } from '../types/viewMonth';

export const getCurrentViewMonth = (): ViewMonth => {
  const today = new Date();

  return { year: today.getFullYear(), month: today.getMonth() + 1 };
};

export const shiftViewMonth = (
  { year, month }: ViewMonth,
  offset: number,
): ViewMonth => {
  const shifted = new Date(year, month - 1 + offset, 1);

  return { year: shifted.getFullYear(), month: shifted.getMonth() + 1 };
};

export const toMonthKey = ({ year, month }: ViewMonth) => {
  return `${year}-${String(month).padStart(2, '0')}`;
};

export const getViewMonthFromDate = (dateString: string): ViewMonth => {
  const [year, month] = dateString.split('-').map(Number);

  return { year: year ?? 0, month: month ?? 1 };
};

export const getDaysInViewMonth = ({ year, month }: ViewMonth) => {
  return new Date(year, month, 0).getDate();
};

// 순위 이력은 이번 달을 포함한 최근 count개월만 볼 수 있다(백엔드가 최근 기록만 내려준다).
export const isWithinRecentMonths = (viewMonth: ViewMonth, count: number) => {
  const oldestMonth = shiftViewMonth(getCurrentViewMonth(), -(count - 1));

  return toMonthKey(viewMonth) >= toMonthKey(oldestMonth);
};

export const getRestoredMonth = (
  saved: MemberViewMonth | undefined,
  memberId: number | undefined,
  joinedAt: string | undefined,
): ViewMonth | undefined => {
  if (
    !saved?.viewMonth ||
    !memberId ||
    saved.memberId !== memberId ||
    !joinedAt
  )
    return;

  const { year, month } = saved.viewMonth;
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    month < 1 ||
    month > 12
  )
    return;

  const key = toMonthKey(saved.viewMonth);
  if (
    key >= toMonthKey(getViewMonthFromDate(joinedAt)) &&
    key <= toMonthKey(getCurrentViewMonth())
  )
    return saved.viewMonth;
};
