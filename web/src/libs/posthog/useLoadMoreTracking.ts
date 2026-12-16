import { useEffect, useRef } from 'react';
import { trackPostHogEvent } from './posthog';
import type { ProductProperties } from './events';

interface UseLoadMoreTrackingParams {
  listKey: string;
  pageCount: number;
  properties: ProductProperties;
}

// 캐시에 남은 여러 페이지를 다시 보여 줄 때는 세지 않고, 보는 동안 페이지가 늘어난 경우만 센다.
export const useLoadMoreTracking = ({
  listKey,
  pageCount,
  properties,
}: UseLoadMoreTrackingParams) => {
  const previousRef = useRef({ listKey, pageCount });

  useEffect(() => {
    const previous = previousRef.current;
    previousRef.current = { listKey, pageCount };
    if (previous.listKey !== listKey || previous.pageCount === 0) return;
    if (pageCount <= previous.pageCount) return;
    trackPostHogEvent('list_more_loaded', {
      trigger: 'auto',
      ...properties,
      page: pageCount,
    });
  }, [listKey, pageCount, properties]);
};
