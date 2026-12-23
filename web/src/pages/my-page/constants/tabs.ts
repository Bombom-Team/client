export const MY_PAGE_DEFAULT_TABS = [
  { id: 'profile', labelKey: 'profile', to: '/my/profile' },
  {
    id: 'reading-activity',
    labelKey: 'readingActivity',
    to: '/my/reading-activity',
  },
  { id: 'challenges', labelKey: 'challenges', to: '/my/challenges' },
  { id: 'newsletters', labelKey: 'newsletters', to: '/my/newsletters' },
  { id: 'rewards', labelKey: 'rewards', to: '/my/rewards' },
] as const;

// 알림 설정은 앱에서만 바꿀 수 있다
export const MY_PAGE_WEBVIEW_TABS = [
  {
    id: 'notification',
    labelKey: 'notification',
    to: '/my/notification',
  },
] as const;
