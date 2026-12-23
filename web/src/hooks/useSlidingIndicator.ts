import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';

interface IndicatorRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * 선택된 항목의 위치와 크기를 측정해, 선택 배경이 항목 사이를 미끄러지듯 이동하게 한다.
 * 항목과 선택 배경은 같은 positioned 부모 안에 있어야 한다(offsetLeft 기준이 같아야 함).
 * 라벨 길이·글자 배율·창 크기로 항목 폭이 바뀌어도 ResizeObserver로 다시 측정한다.
 */
export const useSlidingIndicator = <Key extends string>(
  activeKey: Key | null,
) => {
  const itemsRef = useRef(new Map<Key, HTMLElement>());
  const [rect, setRect] = useState<IndicatorRect | null>(null);

  const measure = useCallback(() => {
    const activeItem = activeKey ? itemsRef.current.get(activeKey) : undefined;
    if (!activeItem) {
      setRect(null);
      return;
    }

    const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = activeItem;
    setRect((prev) =>
      prev &&
      prev.left === offsetLeft &&
      prev.top === offsetTop &&
      prev.width === offsetWidth &&
      prev.height === offsetHeight
        ? prev
        : {
            left: offsetLeft,
            top: offsetTop,
            width: offsetWidth,
            height: offsetHeight,
          },
    );
  }, [activeKey]);

  useLayoutEffect(() => {
    measure();

    if (typeof ResizeObserver === 'undefined') return;

    // 다른 항목의 폭이 바뀌면 선택 항목의 위치도 바뀌므로 모든 항목을 관찰한다.
    const observer = new ResizeObserver(measure);
    itemsRef.current.forEach((item) => observer.observe(item));

    return () => observer.disconnect();
  }, [measure]);

  const registerItem = useCallback(
    (key: Key) => (element: HTMLElement | null) => {
      if (element) {
        itemsRef.current.set(key, element);
      } else {
        itemsRef.current.delete(key);
      }
    },
    [],
  );

  return useMemo(() => ({ rect, registerItem }), [rect, registerItem]);
};
