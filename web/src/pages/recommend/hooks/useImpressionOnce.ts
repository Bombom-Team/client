import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

interface UseImpressionOnceParams<T extends Element> {
  targetRef: RefObject<T | null>;
  /** 대상 영역 중 이 비율 이상이 화면에 보이면 노출로 본다 */
  threshold?: number;
  onImpression: () => void;
}

/**
 * 대상이 처음 화면에 보였을 때 한 번만 onImpression을 호출한다.
 * 컴포넌트가 마운트된 동안 다시 보여도 호출하지 않는다.
 */
export const useImpressionOnce = <T extends Element>({
  targetRef,
  threshold = 0.5,
  onImpression,
}: UseImpressionOnceParams<T>) => {
  const hasImpressedRef = useRef(false);
  const onImpressionRef = useRef(onImpression);

  useEffect(() => {
    onImpressionRef.current = onImpression;
  }, [onImpression]);

  useEffect(() => {
    const target = targetRef.current;
    if (!target || hasImpressedRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const isVisible = entries.some(
          (entry) =>
            entry.isIntersecting && entry.intersectionRatio >= threshold,
        );
        if (!isVisible || hasImpressedRef.current) return;

        hasImpressedRef.current = true;
        observer.disconnect();
        onImpressionRef.current();
      },
      { threshold },
    );

    observer.observe(target);

    return () => observer.disconnect();
  }, [targetRef, threshold]);
};
