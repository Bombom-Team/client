import { useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';

// 한 페이지씩 옆으로 밀어 넘기는 순위표. 손가락으로 밀어도, 버튼·점을 눌러도 같은 페이지 번호를 쓴다.
export const useSwipePages = () => {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const swipeRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);

  useEffect(() => {
    const swipe = swipeRef.current;
    if (!swipe) return;

    let frameId: number | null = null;
    const handleScroll = () => {
      if (frameId !== null) return;
      frameId = requestAnimationFrame(() => {
        frameId = null;
        setPage(Math.round(swipe.scrollLeft / swipe.clientWidth));
      });
    };

    swipe.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      swipe.removeEventListener('scroll', handleScroll);
      if (frameId !== null) cancelAnimationFrame(frameId);
    };
  }, []);

  const moveTo = useCallback(
    (nextPage: number, { isInstant = false } = {}) => {
      const swipe = swipeRef.current;
      if (!swipe) return;
      swipe.scrollTo({
        left: nextPage * swipe.clientWidth,
        behavior: isInstant || shouldReduceMotion ? 'auto' : 'smooth',
      });
      setPage(nextPage);
    },
    [shouldReduceMotion],
  );

  return { swipeRef, page, moveTo };
};
