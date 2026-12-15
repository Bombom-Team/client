import { NEW_NOTICE_DAYS } from '../constants/notice';
import { getDatesDiff } from '@/utils/date';
import type { Locale } from '@/libs/i18n/locale';

// 올해 공지는 연도를 빼고 보여준다. ko: '3월 9일', en: 'March 9'
export const formatNoticeDate = (
  dateString: string,
  locale: Locale,
  now = new Date(),
) => {
  const date = new Date(dateString);
  const isThisYear = date.getFullYear() === now.getFullYear();

  return new Intl.DateTimeFormat(locale, {
    year: isThisYear ? undefined : 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
};

export const isNewNotice = (dateString: string, now = new Date()) =>
  getDatesDiff(new Date(dateString), now) < NEW_NOTICE_DAYS;
