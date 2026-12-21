import { useEffect, useRef, type RefObject } from 'react';
import { getVisit } from './context';
import { trackPostHogEvent } from './posthog';
import { trackOnce } from './visit';

const USER_MOVE_EVENTS = ['wheel', 'touchmove', 'keydown', 'pointerdown'];

export const useReadingSession = (
  ref: RefObject<HTMLElement | null>,
  id: number,
  type: 'guide' | 'article',
  read: boolean | undefined,
) => {
  const readRef = useRef(read);
  useEffect(() => {
    readRef.current = read;
  }, [read]);
  const ready = read !== undefined;
  useEffect(() => {
    const node = ref.current;
    if (!node || !ready) return;
    const fields = { article_id: id, content_type: type };
    const viewId = getVisit()?.id;
    let startDepth: number | undefined;
    let maxDepth = 0;
    let elapsed = 0;
    let activeSince: number | undefined;
    let ended = false;
    let hasUserMoved = false;
    let timer: number | undefined;
    const duration = () =>
      elapsed +
      (activeSince === undefined ? 0 : performance.now() - activeSince);
    const measure = () => {
      if (document.hidden || ended) return;
      const rect = node.getBoundingClientRect();
      if (!rect.height) return;
      const depth = Math.max(
        0,
        Math.min(
          100,
          Math.floor(((innerHeight - rect.top) * 100) / rect.height),
        ),
      );
      const isFirstMeasure = startDepth === undefined;
      // 저장된 위치나 형광펜으로 이동한 거리는 읽은 깊이가 아니므로 시작 위치로만 쓴다.
      if (!hasUserMoved) {
        startDepth = Math.max(
          0,
          Math.min(100, Math.floor((-rect.top * 100) / rect.height)),
        );
        maxDepth = Math.max(maxDepth, startDepth);
      }
      if (isFirstMeasure) {
        trackOnce(type === 'article' ? 'article_opened' : 'guide_opened', {
          ...fields,
          is_read: readRef.current,
          start_depth: startDepth,
        });
      }
      for (const milestone of [25, 50, 75, 100]) {
        if (maxDepth < milestone && depth >= milestone)
          trackOnce('article_scroll_reached', { ...fields, depth: milestone });
      }
      maxDepth = Math.max(maxDepth, depth);
    };
    const pause = () => {
      elapsed = duration();
      activeSince = undefined;
      window.clearTimeout(timer);
    };
    const resume = () => {
      pause();
      if (document.hidden || ended) return;
      measure();
      activeSince = performance.now();
      if (elapsed < 5000)
        timer = window.setTimeout(() => {
          if (!document.hidden) trackOnce('article_read_started', fields);
        }, 5000 - elapsed);
    };
    const finish = () => {
      pause();
      if (ended || startDepth === undefined) return;
      ended = true;
      trackPostHogEvent('article_read_exited', {
        ...fields,
        start_depth: startDepth,
        max_depth: maxDepth,
        active_seconds: Math.floor(elapsed / 1000),
        is_read: readRef.current,
        view_id: viewId,
      });
    };
    const markUserMoved = () => {
      hasUserMoved = true;
    };
    const frame = requestAnimationFrame(resume);
    for (const name of USER_MOVE_EVENTS)
      window.addEventListener(name, markUserMoved, {
        passive: true,
        capture: true,
      });
    window.addEventListener('scroll', measure, true);
    window.addEventListener('pagehide', finish);
    document.addEventListener('visibilitychange', resume);
    return () => {
      cancelAnimationFrame(frame);
      for (const name of USER_MOVE_EVENTS)
        window.removeEventListener(name, markUserMoved, true);
      window.removeEventListener('scroll', measure, true);
      window.removeEventListener('pagehide', finish);
      document.removeEventListener('visibilitychange', resume);
      finish();
    };
  }, [ref, id, type, ready]);
};
