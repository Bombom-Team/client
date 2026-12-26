import { trackPostHogEvent } from './posthog';
import type { ProductProperties } from './events';

// 경로, 링크 문구나 대화상자 내용은 읽지 않고 지정한 메뉴 위치와 이동 대상만 분류한다.
const DESTINATIONS: Record<string, ProductProperties['section']> = {
  '/': 'recommended',
  '/today': 'today',
  '/storage': 'storage',
  '/memo': 'memo',
  '/guide': 'guide',
  '/bookmark': 'bookmark',
  '/my': 'my_page',
  '/my/profile': 'profile',
  '/my/newsletters': 'subscriptions',
  '/my/challenges': 'challenges',
  '/my/rewards': 'rewards',
  '/my/notification': 'notifications',
  '/my/reading-activity': 'reading_activity',
  '/challenge': 'challenge',
  '/notice': 'notice',
  '/ranking': 'ranking',
  '/newsletter-requests': 'request',
};

const LOCATIONS = {
  NAV: 'navigation',
  HEADER: 'header',
  FOOTER: 'footer',
  ASIDE: 'sidebar',
} as const;

const getLocation = (link: Element) => {
  const tagName = link.closest('nav,header,footer,aside')?.tagName;
  return LOCATIONS[tagName as keyof typeof LOCATIONS];
};

const getCloseTrigger = (target: Element): ProductProperties['trigger'] => {
  if (target.closest('[data-dialog-close]')) return 'close';
  return target.closest('[role="dialog"]') ? 'button' : 'dismiss';
};

export const observeInteractions = () => {
  const dialogs = new Set<Element>();
  let trigger: ProductProperties['trigger'];
  const inspect = (node: Node, open: boolean) => {
    if (!(node instanceof Element)) return;
    const selector = '[role="dialog"][aria-modal="true"]';
    const elements = node.matches(selector)
      ? [node]
      : node.querySelectorAll(selector);
    for (const dialog of elements) {
      if (open === dialogs.has(dialog)) continue;
      if (open) dialogs.add(dialog);
      else dialogs.delete(dialog);
      trackPostHogEvent(open ? 'dialog_opened' : 'dialog_closed', {
        dialog: dialog.getAttribute(
          'data-dialog',
        ) as ProductProperties['dialog'],
        trigger: open ? undefined : trigger,
        count: dialogs.size,
      });
    }
  };
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      record.removedNodes.forEach((node) => inspect(node, false));
      record.addedNodes.forEach((node) => inspect(node, true));
    }
    trigger = undefined;
  });
  observer.observe(document.body, { childList: true, subtree: true });
  document.addEventListener(
    'keydown',
    (event) => {
      trigger = event.key === 'Escape' ? 'dismiss' : undefined;
    },
    true,
  );
  document.addEventListener(
    'click',
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      trigger = getCloseTrigger(target);
      const link = target.closest('nav a,header a,footer a,aside a');
      if (
        !(link instanceof HTMLAnchorElement) ||
        link.origin !== location.origin
      )
        return;
      const section = DESTINATIONS[link.pathname];
      if (section)
        trackPostHogEvent('navigation_clicked', {
          section,
          location: getLocation(link),
          trigger: 'link',
        });
    },
    true,
  );
};
