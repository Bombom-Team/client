import { act, render } from '@testing-library/react';
import { useRef } from 'react';
import { useImpressionOnce } from './useImpressionOnce';

interface ObserverRecord {
  callback: IntersectionObserverCallback;
  options?: IntersectionObserverInit;
  isDisconnected: boolean;
}

const observerRecords: ObserverRecord[] = [];

class MockIntersectionObserver {
  private record: ObserverRecord;

  constructor(
    callback: IntersectionObserverCallback,
    options?: IntersectionObserverInit,
  ) {
    this.record = { callback, options, isDisconnected: false };
    observerRecords.push(this.record);
  }

  observe = () => {};
  unobserve = () => {};
  disconnect = () => {
    this.record.isDisconnected = true;
  };
}

beforeAll(() => {
  global.IntersectionObserver =
    MockIntersectionObserver as unknown as typeof IntersectionObserver;
});

afterEach(() => {
  observerRecords.length = 0;
});

const getActiveObserver = () => {
  const record = observerRecords.find(({ isDisconnected }) => !isDisconnected);
  if (!record) throw new Error('관찰 중인 observer가 없습니다.');
  return record;
};

const emitIntersection = (
  record: ObserverRecord,
  intersectionRatio: number,
) => {
  act(() => {
    record.callback(
      [
        {
          isIntersecting: intersectionRatio > 0,
          intersectionRatio,
        } as IntersectionObserverEntry,
      ],
      {} as IntersectionObserver,
    );
  });
};

interface TestTargetProps {
  onImpression: () => void;
}

const TestTarget = ({ onImpression }: TestTargetProps) => {
  const targetRef = useRef<HTMLDivElement>(null);
  useImpressionOnce({ targetRef, threshold: 0.5, onImpression });

  return <div ref={targetRef} />;
};

describe('useImpressionOnce', () => {
  it('threshold 옵션으로 observer를 만든다', () => {
    render(<TestTarget onImpression={jest.fn()} />);

    expect(getActiveObserver().options).toEqual({ threshold: 0.5 });
  });

  it('보이는 비율이 threshold보다 작으면 호출하지 않는다', () => {
    const onImpression = jest.fn();
    render(<TestTarget onImpression={onImpression} />);

    emitIntersection(getActiveObserver(), 0.3);

    expect(onImpression).not.toHaveBeenCalled();
  });

  it('여러 번 보여도 처음 한 번만 호출한다', () => {
    const onImpression = jest.fn();
    const { rerender } = render(<TestTarget onImpression={onImpression} />);
    const record = getActiveObserver();

    emitIntersection(record, 0.6);
    emitIntersection(record, 0);
    emitIntersection(record, 1);
    rerender(<TestTarget onImpression={onImpression} />);

    expect(onImpression).toHaveBeenCalledTimes(1);
    expect(record.isDisconnected).toBe(true);
    expect(observerRecords.every(({ isDisconnected }) => isDisconnected)).toBe(
      true,
    );
  });

  it('다시 렌더되어 콜백이 바뀌면 최신 콜백을 호출한다', () => {
    const firstCallback = jest.fn();
    const latestCallback = jest.fn();
    const { rerender } = render(<TestTarget onImpression={firstCallback} />);

    rerender(<TestTarget onImpression={latestCallback} />);
    emitIntersection(getActiveObserver(), 0.5);

    expect(firstCallback).not.toHaveBeenCalled();
    expect(latestCallback).toHaveBeenCalledTimes(1);
  });
});
