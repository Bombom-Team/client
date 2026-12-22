import { t } from 'i18next';
import type { Locale } from '@/libs/i18n/locale';

export const formatDate = (date: Date, separator: string = '.'): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return year + separator + month + separator + day;
};

export const formatDateToKorean = (date: Date) => {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  return `${year}년 ${month}월 ${day}일`;
};

// 화면 언어에 맞춘 월 이름. ko: '9월', en: 'Sep'
export const formatMonthLabel = (month: number, locale: string) =>
  new Intl.DateTimeFormat(locale, { month: 'short' }).format(
    new Date(2000, month - 1, 1),
  );

// 화면 언어에 맞춘 연월. ko: '2026년 9월', en: 'Sep 2026'
export const formatYearMonthLabel = (
  year: number,
  month: number,
  locale: string,
) =>
  new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short' }).format(
    new Date(year, month - 1, 1),
  );

// 화면 언어에 맞춘 월일. ko: '9월 7일', en: 'Sep 7'
export const formatMonthDayLabel = (
  month: number,
  day: number,
  locale: string,
) =>
  new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' }).format(
    new Date(2000, month - 1, day),
  );

export const getDatesInRange = (
  startDate: string,
  endDate: string,
): string[] => {
  const start = new Date(startDate);
  const end = new Date(endDate);

  const result = [];
  while (start <= end) {
    result.push(formatDate(start, '-'));
    start.setDate(start.getDate() + 1);
  }

  return result;
};

export const filterWeekdays = (dates: string[]) => {
  return dates.filter((date) => {
    const day = new Date(date).getDay();
    return day !== 0 && day !== 6;
  });
};

export const compareDates = (date1: Date, date2: Date): -1 | 0 | 1 => {
  const d1 = new Date(date1.getFullYear(), date1.getMonth(), date1.getDate());
  const d2 = new Date(date2.getFullYear(), date2.getMonth(), date2.getDate());

  if (d1.getTime() < d2.getTime()) return -1;
  if (d1.getTime() > d2.getTime()) return 1;
  return 0;
};

export const getDatesDiff = (date1: Date, date2: Date) => {
  const timesDiff = Math.abs(date1.getTime() - date2.getTime());
  const daysDiff = Math.floor(timesDiff / (1000 * 60 * 60 * 24));
  return daysDiff;
};

// 화면 언어에 맞춘 연월일. ko: '2026년 9월 7일', en: 'September 7, 2026'
export const formatLongDate = (date: Date, locale: Locale) =>
  new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);

// 화면 언어에 맞춘 시각. ko: '오후 3:05', en: '3:05 PM'
export const formatTime = (date: Date, locale: Locale) =>
  new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);

// 이 범위를 넘는 미래 시각은 기기 시계 오차가 아니라 잘못된 값으로 보고 날짜를 그대로 보여준다
const FUTURE_TOLERANCE_MS = 60 * 1000;

export const convertRelativeTime = (
  dateString: string,
  locale: Locale = 'ko',
) => {
  const now = new Date();
  const targetDate = new Date(dateString);
  const diffMs = now.getTime() - targetDate.getTime();

  // 날짜가 비어 있거나 형식이 깨지면 NaN 비교가 모두 false로 빠져 "NaN.NaN.NaN"이 노출된다
  if (Number.isNaN(diffMs)) return '';

  // 기기 시계가 서버보다 몇 초 늦는 일은 흔해, 그 정도 미래는 방금 보낸 것으로 다룬다
  if (diffMs < 0) {
    return diffMs < -FUTURE_TOLERANCE_MS
      ? formatDate(targetDate)
      : t('shared.justNow', { lng: locale });
  }

  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  const relativeTimeFormat = new Intl.RelativeTimeFormat(locale, {
    numeric: 'always',
  });

  if (diffSeconds < 60) return t('shared.justNow', { lng: locale });
  if (diffMinutes < 60)
    return relativeTimeFormat.format(-diffMinutes, 'minute');
  if (diffHours < 24) return relativeTimeFormat.format(-diffHours, 'hour');
  if (diffDays < 7) return relativeTimeFormat.format(-diffDays, 'day');
  return formatDate(targetDate);
};

const seoulDateFormatter = new Intl.DateTimeFormat('ko-KR', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: 'Asia/Seoul',
});
export const formatDateInSeoul = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return seoulDateFormatter
    .formatToParts(date)
    .filter(({ type }) => type !== 'literal')
    .map(({ value }) => value)
    .join('.');
};
