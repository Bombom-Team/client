import type { Locale } from '@/libs/i18n/locale';

export const formatEventDateTime = (date: Date) => {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');

  return `${month}월 ${day}일 ${hours}:${minutes}`;
};

// 화면 언어에 맞춘 발급 시각. ko: '2월 23일 14:05', en: 'February 23 at 14:05'
export const formatEventIssuedAt = (date: Date, locale: Locale) =>
  new Intl.DateTimeFormat(locale, {
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date);

export const extractKSTDate = (date: Date) => {
  const time = date.getTime();

  const utcMs = time + date.getTimezoneOffset() * 60 * 1000;
  const kstMs = utcMs + 9 * 60 * 60 * 1000;
  const kst = new Date(kstMs);

  return {
    year: kst.getUTCFullYear(),
    month: kst.getUTCMonth() + 1,
    date: kst.getUTCDate(),
  };
};
