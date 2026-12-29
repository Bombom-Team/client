import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BomiCategory } from '../types/bomiCategory';

type ScrollDirection = 'left' | 'right';

// 탭 줄 끝에서 1px 안쪽이면 끝까지 스크롤한 것으로 본다(소수점 폭 오차)
const SCROLL_END_TOLERANCE = 1;
const SCROLL_STEP_RATIO = 0.6;

interface UseCategoryScrollParams {
  // 탭 줄 양끝에서 페이드·화살표가 덮는 폭(px). 고른 탭이 그 아래에 가리지 않게 한다.
  edgeInset: number;
}

export const useCategoryScroll = ({ edgeInset }: UseCategoryScrollParams) => {
  // 기기 폭이 PC와 모바일 사이로 바뀌면 탭 줄이 다른 자리에 새로 그려진다. 새 요소에 다시 붙도록 요소를 상태로 받는다.
  const [list, setList] = useState<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // 탭 줄이 좌우로 더 넘어갈 수 있는지 계산한다. 스크롤·크기 변경이 연속으로 와도 프레임당 한 번만 갱신한다.
  useEffect(() => {
    if (!list) return;

    let animationFrameId: number | null = null;

    const updateCanScroll = () => {
      setCanScrollLeft(list.scrollLeft > SCROLL_END_TOLERANCE);
      setCanScrollRight(
        list.scrollLeft + list.clientWidth <
          list.scrollWidth - SCROLL_END_TOLERANCE,
      );
    };

    const scheduleUpdate = () => {
      if (animationFrameId !== null) return;

      animationFrameId = window.requestAnimationFrame(() => {
        animationFrameId = null;
        updateCanScroll();
      });
    };

    updateCanScroll();
    list.addEventListener('scroll', scheduleUpdate, { passive: true });
    // 탭 줄 폭뿐 아니라 탭 라벨 폭(언어 전환, 웹폰트 적용, 글자 크기 변경)이 바뀌어도 다시 계산한다
    const resizeObserver = new ResizeObserver(scheduleUpdate);
    resizeObserver.observe(list);
    Array.from(list.children).forEach((tab) => resizeObserver.observe(tab));

    return () => {
      list.removeEventListener('scroll', scheduleUpdate);
      resizeObserver.disconnect();
      if (animationFrameId !== null) {
        window.cancelAnimationFrame(animationFrameId);
      }
    };
  }, [list]);

  // 누른 탭이 잘려 있거나 끝 페이드에 가려 있으면 보이는 곳까지 탭 줄만 가로로 스크롤한다.
  // 이미 고른 탭을 다시 눌러도 보이게 하려고 선택값 변화가 아니라 탭을 누를 때마다 부른다.
  // scrollIntoView는 탭 줄이 화면 밖에 있을 때 페이지까지 세로로 움직여서 쓰지 않는다.
  const revealCategory = useCallback(
    (category: BomiCategory) => {
      const tab = list?.querySelector<HTMLElement>(
        `[data-category="${category}"]`,
      );
      if (!list || !tab) return;

      const listRect = list.getBoundingClientRect();
      const tabRect = tab.getBoundingClientRect();
      const hiddenOnLeft = listRect.left + edgeInset - tabRect.left;
      const hiddenOnRight = tabRect.right - (listRect.right - edgeInset);

      if (hiddenOnLeft > 0) {
        list.scrollBy({ left: -hiddenOnLeft, behavior: 'smooth' });
      } else if (hiddenOnRight > 0) {
        list.scrollBy({ left: hiddenOnRight, behavior: 'smooth' });
      }
    },
    [edgeInset, list],
  );

  const scrollCategories = useCallback(
    (direction: ScrollDirection) => {
      if (!list) return;

      const scrollAmount = list.clientWidth * SCROLL_STEP_RATIO;
      list.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    },
    [list],
  );

  return useMemo(
    () => ({
      scrollRef: setList,
      canScrollLeft,
      canScrollRight,
      scrollCategories,
      revealCategory,
    }),
    [canScrollLeft, canScrollRight, scrollCategories, revealCategory],
  );
};
