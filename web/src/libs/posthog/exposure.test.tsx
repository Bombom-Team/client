import { act, render } from '@testing-library/react';
import { enterVisit } from './context';
import { observeExposure } from './exposure';
import { trackPostHogEvent } from './posthog';

jest.mock('./posthog', () => ({ trackPostHogEvent: jest.fn() }));

let notifyVisible: (isVisible: boolean) => void = () => {};

class MockIntersectionObserver {
  constructor(callback: (entries: unknown[]) => void) {
    notifyVisible = (isVisible) =>
      callback([
        {
          isIntersecting: isVisible,
          intersectionRatio: isVisible ? 1 : 0,
          boundingClientRect: { height: 10, top: 0 },
          intersectionRect: { height: 10 },
        },
      ]);
  }
  observe = jest.fn();
  disconnect = jest.fn();
}

const Card = ({ rank = 1 }: { rank?: number }) => (
  <div
    ref={observeExposure('leaderboard_viewed', {
      section: 'ranking',
      value: rank,
    })}
  />
);

describe('observeExposure', () => {
  const original = window.IntersectionObserver;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    Object.assign(window, { IntersectionObserver: MockIntersectionObserver });
    enterVisit('/', '/');
  });

  afterEach(() => {
    jest.useRealTimers();
    Object.assign(window, { IntersectionObserver: original });
  });

  it('1초가 되기 전에 다시 렌더링돼도 재던 시간을 이어 한 번 기록한다', async () => {
    const { rerender } = render(<Card />);
    act(() => notifyVisible(true));

    for (let count = 0; count < 4; count += 1) {
      jest.advanceTimersByTime(300);
      await act(async () => rerender(<Card />));
    }

    expect(trackPostHogEvent).toHaveBeenCalledTimes(1);
  });

  it('1초를 채우기 전에 화면에서 사라지면 기록하지 않는다', () => {
    render(<Card />);
    notifyVisible(true);
    jest.advanceTimersByTime(900);
    notifyVisible(false);
    jest.advanceTimersByTime(1000);

    expect(trackPostHogEvent).not.toHaveBeenCalled();
  });

  it('컴포넌트가 사라지면 남은 시간을 재지 않는다', async () => {
    const { unmount } = render(<Card />);
    notifyVisible(true);
    await act(async () => unmount());
    jest.advanceTimersByTime(2000);

    expect(trackPostHogEvent).not.toHaveBeenCalled();
  });

  it('같은 대상의 값만 바뀌면 한 방문에서 다시 세지 않는다', async () => {
    const { rerender } = render(<Card rank={1} />);
    notifyVisible(true);
    jest.advanceTimersByTime(1000);
    await act(async () => rerender(<Card rank={2} />));
    notifyVisible(true);
    jest.advanceTimersByTime(1000);

    expect(trackPostHogEvent).toHaveBeenCalledTimes(1);
  });
});
