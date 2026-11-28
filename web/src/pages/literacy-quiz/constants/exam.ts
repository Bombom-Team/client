export const TIME_LIMIT_SECONDS = 300;

export const TIME_WARN_SECONDS = 60;

export const CHOICE_MARKS = ['①', '②', '③', '④'];

export const AUTO_SCROLL_DELAY_MS = 280;

// 다음 문항 시작이 화면 위에서 이 비율 안쪽에 있으면 이미 보이는 것으로 보고 자동 이동하지 않는다.
export const AUTO_SCROLL_UPPER_VIEW_RATIO = 0.35;

export const NOTICE_DURATION_MS = 1500;

export const WATERMARK_TEXT = '봄봄 문해력 퀴즈 · bombom.news';

export const PRINT_SCREEN_CLIPBOARD_TEXT =
  '봄봄 문해력 평가 시험지는 캡처할 수 없어요';

export const LEAVE_MESSAGES = {
  blur: '풀이 중에 시험 화면을 벗어났어요.',
  hidden: '풀이 중에 다른 앱이나 탭으로 나갔어요.',
  printscreen: '화면 캡처 키를 눌렀어요.',
} as const;

export const BLOCKED_SHORTCUT_KEYS = ['c', 'x', 'a', 'p', 's'];
