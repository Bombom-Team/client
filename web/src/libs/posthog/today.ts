import { trackPostHogEvent } from './posthog';

let date = '';
let count = 0;
let unread = new Set<string>();
export const observeToday = (
  items: { articleId: number; type: string; isRead: boolean }[],
) => {
  date = new Date().toDateString();
  count = items.length;
  unread = new Set(
    items
      .filter((item) => !item.isRead)
      .map((item) => item.type + item.articleId),
  );
};

export const confirmRead = (type: 'article' | 'guide', id: number) => {
  if (
    date === new Date().toDateString() &&
    unread.delete(type + id) &&
    !unread.size
  )
    trackPostHogEvent('today_all_read', { count });
};
