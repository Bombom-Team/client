import { useEffect, useState } from 'react';

// 화면을 offset(px)보다 많이 내렸는지 알려 준다.
export const useIsScrolledPast = (offset: number) => {
  const [isScrolledPast, setIsScrolledPast] = useState(false);

  useEffect(() => {
    let animationFrameId: number | null = null;

    const scheduleUpdate = () => {
      if (animationFrameId !== null) return;

      animationFrameId = window.requestAnimationFrame(() => {
        animationFrameId = null;
        setIsScrolledPast(window.scrollY > offset);
      });
    };

    scheduleUpdate();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      if (animationFrameId !== null) {
        window.cancelAnimationFrame(animationFrameId);
      }
    };
  }, [offset]);

  return isScrolledPast;
};
