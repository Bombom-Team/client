import { useEffect, useMemo } from 'react';
import { useDebounce } from './useDebounce';
import { READ_THRESHOLD } from '@/constants/article';
import { createStorage } from '@/utils/localStorage';
import { getScrollPercent } from '@/utils/scroll';

import type { RefObject } from 'react';

const DEFAULT_SCROLL_LOCATION = 0;

type StorageKey = `scroll-${string}`;

interface UseScrollRestorationParams {
  pathname: string;
  enabled: boolean;
  threshold?: number;
  highlightId?: number;
  contentRef: RefObject<HTMLDivElement | null>;
}

const useScrollRestoration = ({
  pathname,
  enabled,
  highlightId,
  contentRef,
  threshold = READ_THRESHOLD,
}: UseScrollRestorationParams) => {
  const storageKey: StorageKey = `scroll-${pathname}`;
  const scrollStorage = useMemo(
    () => createStorage<number>(storageKey, DEFAULT_SCROLL_LOCATION),
    [storageKey],
  );

  const handleScroll = useDebounce(() => {
    const scrollPercent = getScrollPercent();
    if (scrollPercent >= threshold) {
      scrollStorage.remove();
      return;
    }

    scrollStorage.set(window.scrollY);
  }, 100);

  useEffect(() => {
    if (!enabled) return;
    const frameId = requestAnimationFrame(() => {
      const marks =
        highlightId === undefined
          ? undefined
          : contentRef.current?.querySelectorAll(
              `mark[data-highlight-id="${highlightId}"]`,
            );
      if (marks?.[0]) {
        marks[0].scrollIntoView({ block: 'center', behavior: 'instant' });
        marks.forEach((mark) =>
          mark.animate(
            [
              { outline: '2px solid currentColor' },
              { outline: '2px solid transparent' },
            ],
            1200,
          ),
        );
        return;
      }
      const top = scrollStorage.get();
      if (top) window.scroll({ top, behavior: 'instant' });
    });
    return () => cancelAnimationFrame(frameId);
  }, [enabled, highlightId, contentRef, scrollStorage]);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [handleScroll]);
};

export default useScrollRestoration;
