import type { AppTheme } from '@bombom/shared/theme';

// 공지는 수십 개 규모라 한 번에 받아 카테고리 필터·개수·이전/다음 글을 클라이언트에서 계산한다
export const NOTICE_LIST_SIZE = 100;

export const NEW_NOTICE_DAYS = 15;

// 서버 categoryName(한글 라벨) 순서대로 필터를 보여준다
export const NOTICE_CATEGORIES = [
  '공지',
  '업데이트',
  '이벤트',
  '점검',
] as const;

export type NoticeCategory = (typeof NOTICE_CATEGORIES)[number];

// 태그는 무채색으로 두고, 서비스 이용에 영향을 주는 점검만 색으로 알린다
export const NOTICE_CATEGORY_COLORS: Record<
  NoticeCategory,
  keyof AppTheme['colors']
> = {
  공지: 'textSecondary',
  업데이트: 'textSecondary',
  이벤트: 'textSecondary',
  점검: 'error',
};
