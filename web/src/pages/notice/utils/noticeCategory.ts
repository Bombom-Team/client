import { NOTICE_CATEGORIES, type NoticeCategory } from '../constants/notice';

export const isNoticeCategory = (value: unknown): value is NoticeCategory =>
  typeof value === 'string' &&
  (NOTICE_CATEGORIES as readonly string[]).includes(value);
