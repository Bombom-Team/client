import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DRUM_SLIDE_DURATION_MS,
  SLIDE_DURATION_MS,
  STORY_SLIDE_COUNT,
} from '../constants/result';

const LAST_INDEX = STORY_SLIDE_COUNT - 1;

const clampIndex = (index: number) => Math.max(0, Math.min(LAST_INDEX, index));

interface UseStoryPlayerParams {
  startAtLast: boolean;
}

// 결과 스토리: 두구두구 → 성장 → 칭호 → 마지막 장. 마지막 장 전까지는 시간이 지나면 저절로 넘어간다.
// 동작 감소 설정이어도 읽을 시간은 같게 두고, 각 장의 애니메이션만 끈다.
// 진행 막대로 장을 고르면 자동 넘김을 멈추고 그 장에 머문다. 다시 재생하면 그 장부터 처음 시간으로 넘어간다.
export const useStoryPlayer = ({ startAtLast }: UseStoryPlayerParams) => {
  const [slide, setSlide] = useState(() => ({
    index: startAtLast ? LAST_INDEX : 0,
    previousIndex: startAtLast ? LAST_INDEX : 0,
    // 같은 장을 다시 골라도 진행 막대 애니메이션을 처음부터 다시 그리도록 바꾸는 값
    playId: 0,
  }));
  const [isPaused, setIsPaused] = useState(false);

  const goTo = useCallback((index: number) => {
    setSlide((current) => ({
      index: clampIndex(index),
      previousIndex: current.index,
      playId: current.playId,
    }));
  }, []);

  const goNext = useCallback(() => goTo(slide.index + 1), [goTo, slide.index]);
  const goPrevious = useCallback(
    () => goTo(slide.index - 1),
    [goTo, slide.index],
  );

  const jumpTo = useCallback((index: number) => {
    setSlide((current) => ({
      index: clampIndex(index),
      previousIndex: current.index,
      playId: current.playId + 1,
    }));
    setIsPaused(true);
  }, []);

  const resume = useCallback(() => {
    setSlide((current) => ({ ...current, playId: current.playId + 1 }));
    setIsPaused(false);
  }, []);

  useEffect(() => {
    if (isPaused || slide.index >= LAST_INDEX) return;

    const duration =
      slide.index === 0 ? DRUM_SLIDE_DURATION_MS : SLIDE_DURATION_MS;
    const timerId = setTimeout(() => goTo(slide.index + 1), duration);
    return () => clearTimeout(timerId);
  }, [goTo, isPaused, slide.index, slide.playId]);

  return useMemo(
    () => ({
      index: slide.index,
      previousIndex: slide.previousIndex,
      playId: slide.playId,
      isLast: slide.index === LAST_INDEX,
      isPaused,
      goNext,
      goPrevious,
      jumpTo,
      resume,
    }),
    [
      goNext,
      goPrevious,
      isPaused,
      jumpTo,
      resume,
      slide.index,
      slide.playId,
      slide.previousIndex,
    ],
  );
};
