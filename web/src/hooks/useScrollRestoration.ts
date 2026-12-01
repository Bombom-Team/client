import { useCallback, useEffect, useLayoutEffect, useMemo } from 'react';
import { useDebounce } from './useDebounce';
import { READ_THRESHOLD } from '@/constants/article';
import { createStorage } from '@/utils/localStorage';
import { getScrollPercent } from '@/utils/scroll';

const DEFAULT_SCROLL_LOCATION = 0;

type StorageKey = `scroll-${string}`;

interface UseScrollRestorationParams {
  pathname: string;
  enabled: boolean;
  threshold?: number;
}

const useScrollRestoration = ({
  pathname,
  enabled,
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

  const restoreSavedPosition = useCallback(() => {
    const top = scrollStorage.get();
    if (top) window.scroll({ top, behavior: 'instant' });
  }, [scrollStorage]);

  // 라우터의 스크롤 초기화 직후, 모바일 화면 전환 전에 읽던 위치를 복원한다.
  useLayoutEffect(() => {
    if (!enabled) return;
    const frameId = requestAnimationFrame(restoreSavedPosition);
    return () => cancelAnimationFrame(frameId);
  }, [enabled, restoreSavedPosition]);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [handleScroll]);

  return restoreSavedPosition;
};

export default useScrollRestoration;
