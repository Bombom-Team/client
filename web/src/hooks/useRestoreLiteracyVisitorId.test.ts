import { renderHook } from '@testing-library/react';
import { useRestoreLiteracyVisitorId } from './useRestoreLiteracyVisitorId';
import { isInAppBrowser } from '@/utils/inAppBrowser';

jest.mock('@/utils/inAppBrowser', () => ({ isInAppBrowser: jest.fn() }));

const VISITOR_KEY = 'bombom-literacy-visitor-id';
const VISITOR_ID = '3f2b8c1e-9a4d-4e6f-8b2a-1c3d5e7f9a0b';
const OTHER_VISITOR_ID = '7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d';

const getStoredVisitorId = () => {
  const stored = window.localStorage.getItem(VISITOR_KEY);
  return stored === null ? null : JSON.parse(stored);
};

const currentUrl = () =>
  `${window.location.pathname}${window.location.search}${window.location.hash}`;

describe('useRestoreLiteracyVisitorId', () => {
  beforeEach(() => {
    window.localStorage.clear();
    jest.mocked(isInAppBrowser).mockReturnValue(false);
  });

  afterEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it('주소의 lqv를 저장하고, lqv만 지운 채 나머지 주소는 남긴다', () => {
    window.history.replaceState(
      { key: 'kept' },
      '',
      `/login-guide?redirect=%2Ftoday&lqv=${VISITOR_ID}#top`,
    );

    renderHook(() => useRestoreLiteracyVisitorId());

    expect(getStoredVisitorId()).toBe(VISITOR_ID);
    expect(currentUrl()).toBe('/login-guide?redirect=%2Ftoday#top');
    expect(window.history.state).toEqual({ key: 'kept' });
  });

  it('이미 저장된 visitorId는 덮어쓰지 않는다', () => {
    window.localStorage.setItem(VISITOR_KEY, JSON.stringify(OTHER_VISITOR_ID));
    window.history.replaceState(null, '', `/login-guide?lqv=${VISITOR_ID}`);

    renderHook(() => useRestoreLiteracyVisitorId());

    expect(getStoredVisitorId()).toBe(OTHER_VISITOR_ID);
    expect(currentUrl()).toBe('/login-guide');
  });

  it('UUID 형식이 아닌 lqv는 저장하지 않고 주소에서만 지운다', () => {
    window.history.replaceState(
      null,
      '',
      '/login-guide?lqv=%3Cscript%3E&redirect=%2Ftoday',
    );

    renderHook(() => useRestoreLiteracyVisitorId());

    expect(getStoredVisitorId()).toBeNull();
    expect(currentUrl()).toBe('/login-guide?redirect=%2Ftoday');
  });

  it('인앱브라우저에서는 저장만 하고 주소의 lqv는 남겨 외부 브라우저로 넘긴다', () => {
    jest.mocked(isInAppBrowser).mockReturnValue(true);
    window.history.replaceState(null, '', `/login-guide?lqv=${VISITOR_ID}`);

    renderHook(() => useRestoreLiteracyVisitorId());

    expect(getStoredVisitorId()).toBe(VISITOR_ID);
    expect(currentUrl()).toBe(`/login-guide?lqv=${VISITOR_ID}`);
  });

  it('lqv가 없으면 저장소와 주소를 건드리지 않는다', () => {
    const replaceStateSpy = jest.spyOn(window.history, 'replaceState');
    window.history.pushState(null, '', '/today?tab=all');
    replaceStateSpy.mockClear();

    renderHook(() => useRestoreLiteracyVisitorId());

    expect(getStoredVisitorId()).toBeNull();
    expect(replaceStateSpy).not.toHaveBeenCalled();
    expect(currentUrl()).toBe('/today?tab=all');
    replaceStateSpy.mockRestore();
  });
});
