import { useEffect, useMemo, useRef, useState } from 'react';

const COUNT_UP_DURATION_MS = 1600;

// 처음엔 빠르게 올라가다 끝에서 느려진다.
const easeOutCubic = (progress: number) => 1 - (1 - progress) ** 3;

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

interface UseCountUpParams {
  target: number;
}

// 0부터 target까지 한 번만 세어 올린다. 다 세면 isDone이 true가 된다.
// 동작 감소 설정이면 세지 않고 바로 target을 보여 준다.
// 다 센 뒤 target이 바뀌면(다시 불러온 값) 다시 세지 않고 새 값으로 바로 바꾼다.
export const useCountUp = ({ target }: UseCountUpParams) => {
  const [value, setValue] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const hasPlayedRef = useRef(false);

  useEffect(() => {
    if (target <= 0) return;

    if (hasPlayedRef.current || prefersReducedMotion()) {
      hasPlayedRef.current = true;
      setValue(target);
      setIsDone(true);
      return;
    }

    let frameId = 0;
    let startedAt: number | null = null;

    const step = (now: number) => {
      startedAt ??= now;
      const progress = Math.min(1, (now - startedAt) / COUNT_UP_DURATION_MS);
      if (progress < 1) {
        // 내림으로 세어 최종 숫자는 마지막 프레임에만 나온다. 숫자가 멈추는 순간 도장도 함께 찍힌다.
        setValue(Math.floor(target * easeOutCubic(progress)));
        frameId = requestAnimationFrame(step);
        return;
      }
      hasPlayedRef.current = true;
      setValue(target);
      setIsDone(true);
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [target]);

  return useMemo(() => ({ value, isDone }), [value, isDone]);
};
