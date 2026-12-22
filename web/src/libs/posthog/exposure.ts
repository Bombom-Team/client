import { getVisit, rememberSelection } from './context';
import { trackPostHogEvent } from './posthog';
import { trackOnce } from './visit';
import type { ProductEvent, ProductProperties } from './events';

const EXPOSURE_MS = 1000;

interface Observation {
  key: string;
  isAttached: boolean;
  stop: () => void;
}

const observations = new WeakMap<Element, Observation>();

// 노출 도중 탭이 숨겨지면 연속 시간을 다시 잰다. 빠르게 선택한 카드도 클릭 전에 한 번 센다.
const startObservation = (node: Element, onExposed: () => void) => {
  let timeout: number | undefined;
  let isVisible = false;
  const stop = () => {
    window.clearTimeout(timeout);
    observer.disconnect();
    document.removeEventListener('visibilitychange', schedule);
    node.removeEventListener('click', record, true);
  };
  const record = () => {
    stop();
    if (!document.hidden) onExposed();
  };
  const schedule = () => {
    window.clearTimeout(timeout);
    if (isVisible && !document.hidden)
      timeout = window.setTimeout(record, EXPOSURE_MS);
  };
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const height = entry.boundingClientRect.height;
        const wasVisible = isVisible;
        isVisible =
          entry.isIntersecting &&
          (entry.intersectionRatio >= 0.5 ||
            (height > window.innerHeight &&
              entry.boundingClientRect.top >= 0 &&
              entry.intersectionRect.height >=
                Math.min(window.innerHeight / 2, 160)));
        // 보이는 상태에서 비율만 달라졌다면 재던 시간을 이어 간다.
        if (wasVisible !== isVisible) schedule();
      }
    },
    { threshold: [0, 0.1, 0.25, 0.5, 1] },
  );
  observer.observe(node);
  document.addEventListener('visibilitychange', schedule);
  node.addEventListener('click', record, true);
  return stop;
};

export const observeExposure =
  (name: ProductEvent, properties: ProductProperties = {}) =>
  (node: Element | null) => {
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const visit = getVisit();
    const key = JSON.stringify([visit?.id, name, properties]);
    const previous = observations.get(node);
    // 렌더링마다 ref가 새로 연결된다. 매초 갱신되는 화면에서도 1초를 채우도록 같은 대상은 재던 시간을 잇는다.
    const observation =
      previous?.key === key
        ? previous
        : {
            key,
            isAttached: true,
            stop: startObservation(node, () =>
              trackOnce(name, properties, visit),
            ),
          };
    if (previous !== observation) previous?.stop();
    observation.isAttached = true;
    observations.set(node, observation);

    return () => {
      observation.isAttached = false;
      queueMicrotask(() => {
        if (observation.isAttached) return;
        observation.stop();
        if (observations.get(node) === observation) observations.delete(node);
      });
    };
  };

export const trackCardClick = (
  event:
    | 'article_clicked'
    | 'newsletter_clicked'
    | 'challenge_card_clicked'
    | 'banner_clicked'
    | 'blog_post_clicked',
  properties: ProductProperties,
) => {
  rememberSelection(properties);
  trackPostHogEvent(event, properties);
};
