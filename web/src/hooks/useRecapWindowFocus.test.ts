import { renderHook } from '@testing-library/react';
import { useRecapWindowFocus } from './useRecapWindowFocus';

const refetch = jest.fn().mockResolvedValue(undefined);

it('탭이 계속 보인 채 다른 창에 다녀오면 한 번만 재조회한다', () => {
  renderHook(() => useRecapWindowFocus(refetch));
  window.dispatchEvent(new Event('blur'));
  window.dispatchEvent(new Event('focus'));
  window.dispatchEvent(new Event('focus'));
  expect(refetch).toHaveBeenCalledTimes(1);
});

it('탭이 전환되면 React Query의 재조회 외에 요청을 추가하지 않는다', () => {
  renderHook(() => useRecapWindowFocus(refetch));
  window.dispatchEvent(new Event('blur'));
  window.dispatchEvent(new Event('visibilitychange'));
  window.dispatchEvent(new Event('focus'));
  expect(refetch).not.toHaveBeenCalled();
});

it('리캡을 떠난 뒤에는 창이 활성화돼도 재조회하지 않는다', () => {
  const { unmount } = renderHook(() => useRecapWindowFocus(refetch));
  window.dispatchEvent(new Event('blur'));
  unmount();
  window.dispatchEvent(new Event('focus'));
  expect(refetch).not.toHaveBeenCalled();
});
