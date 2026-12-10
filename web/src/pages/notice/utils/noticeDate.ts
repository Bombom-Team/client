import { NEW_NOTICE_DAYS } from '../constants/notice';
import { getDatesDiff } from '@/utils/date';

export const formatNoticeDate = (dateString: string, now = new Date()) => {
  const date = new Date(dateString);
  const monthDay = `${date.getMonth() + 1}월 ${date.getDate()}일`;

  return date.getFullYear() === now.getFullYear()
    ? monthDay
    : `${date.getFullYear()}년 ${monthDay}`;
};

export const isNewNotice = (dateString: string, now = new Date()) =>
  getDatesDiff(new Date(dateString), now) < NEW_NOTICE_DAYS;
