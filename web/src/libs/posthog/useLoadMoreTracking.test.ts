import { renderHook } from '@testing-library/react';
import { trackPostHogEvent } from './posthog';
import { useLoadMoreTracking } from './useLoadMoreTracking';

jest.mock('./posthog', () => ({ trackPostHogEvent: jest.fn() }));

const renderTracking = (pageCount: number) =>
  renderHook(
    (props: { listKey: string; pageCount: number }) =>
      useLoadMoreTracking({ ...props, properties: { section: 'list' } }),
    { initialProps: { listKey: 'a', pageCount } },
  );

describe('useLoadMoreTracking', () => {
  beforeEach(() => jest.clearAllMocks());

  it('보는 동안 페이지가 늘어나면 한 번 기록한다', () => {
    const { rerender } = renderTracking(1);
    rerender({ listKey: 'a', pageCount: 2 });
    rerender({ listKey: 'a', pageCount: 2 });

    expect(trackPostHogEvent).toHaveBeenCalledTimes(1);
    expect(trackPostHogEvent).toHaveBeenCalledWith(
      'list_more_loaded',
      expect.objectContaining({ page: 2 }),
    );
  });

  it('캐시에 남은 목록을 다시 열거나 다른 목록으로 바꾸면 기록하지 않는다', () => {
    const { rerender } = renderTracking(3);
    rerender({ listKey: 'b', pageCount: 4 });

    expect(trackPostHogEvent).not.toHaveBeenCalled();
  });
});
