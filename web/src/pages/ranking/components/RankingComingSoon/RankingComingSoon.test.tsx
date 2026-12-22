import { theme } from '@bombom/shared/theme';
import { useDevice } from '@bombom/shared/ui-web';
import { ThemeProvider } from '@emotion/react';
import { act, render } from '@testing-library/react';
import RankingComingSoon from './RankingComingSoon';
import { trackEvent } from '@/libs/googleAnalytics/gaEvents';

jest.mock('@bombom/shared/ui-web', () => ({
  ...jest.requireActual('@bombom/shared/ui-web'),
  useDevice: jest.fn(),
}));
jest.mock('@/libs/googleAnalytics/gaEvents', () => ({ trackEvent: jest.fn() }));

const observerCallbacks: IntersectionObserverCallback[] = [];

class MockIntersectionObserver {
  constructor(callback: IntersectionObserverCallback) {
    observerCallbacks.push(callback);
  }

  observe = () => {};
  unobserve = () => {};
  disconnect = () => {};
}

beforeAll(() => {
  global.IntersectionObserver =
    MockIntersectionObserver as unknown as typeof IntersectionObserver;
});

afterEach(() => {
  observerCallbacks.length = 0;
});

const emitIntersection = (intersectionRatio: number) => {
  act(() => {
    observerCallbacks.forEach((callback) =>
      callback(
        [
          {
            isIntersecting: intersectionRatio > 0,
            intersectionRatio,
          } as IntersectionObserverEntry,
        ],
        {} as IntersectionObserver,
      ),
    );
  });
};

const renderComingSoon = () =>
  render(
    <ThemeProvider theme={theme}>
      <RankingComingSoon />
    </ThemeProvider>,
  );

describe('RankingComingSoon', () => {
  it('화면에 절반 이상 보이면 기기 라벨로 예고 화면 노출 이벤트를 보낸다', () => {
    jest.mocked(useDevice).mockReturnValue('pc');
    renderComingSoon();

    emitIntersection(0.6);

    expect(trackEvent).toHaveBeenCalledTimes(1);
    expect(trackEvent).toHaveBeenCalledWith({
      category: 'Ranking',
      action: '랭킹 예고 화면 노출',
      label: 'desktop',
    });
  });

  it('보이는 비율이 절반보다 작으면 노출 이벤트를 보내지 않는다', () => {
    jest.mocked(useDevice).mockReturnValue('mobile');
    renderComingSoon();

    emitIntersection(0.3);

    expect(trackEvent).not.toHaveBeenCalled();
  });

  it('마운트된 동안 여러 번 보여도 노출 이벤트를 한 번만 보낸다', () => {
    jest.mocked(useDevice).mockReturnValue('mobile');
    renderComingSoon();

    emitIntersection(0.6);
    emitIntersection(0);
    emitIntersection(1);

    expect(trackEvent).toHaveBeenCalledTimes(1);
    expect(trackEvent).toHaveBeenCalledWith({
      category: 'Ranking',
      action: '랭킹 예고 화면 노출',
      label: 'mobile',
    });
  });
});
