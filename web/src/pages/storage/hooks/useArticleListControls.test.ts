import { act, renderHook } from '@testing-library/react';
import { useArticleListControls } from './useArticleListControls';
import type { ChangeEvent } from 'react';

const mockSetSearchParam = jest.fn();
let mockChangeSearchParam: (value: string | null) => void = () => {};
let mockInitialSearch: string | null = null;

jest.mock('@/libs/posthog/posthog', () => ({ trackPostHogEvent: jest.fn() }));
jest.mock('@/hooks/useSearchParamState', () => ({
  useSearchParamState: (key: string) => {
    const { useState } = jest.requireActual<typeof import('react')>('react');
    const [value, setValue] = useState<string | null>(
      key === 'search' ? mockInitialSearch : null,
    );
    if (key !== 'search') return [value, setValue];

    mockChangeSearchParam = setValue;
    mockSetSearchParam.mockImplementation(setValue);
    return [value, mockSetSearchParam];
  },
}));

const createChangeEvent = (value: string) =>
  ({ target: { value } }) as ChangeEvent<HTMLInputElement>;

describe('useArticleListControls', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockSetSearchParam.mockReset();
    mockInitialSearch = null;
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('화면을 열기만 하면 주소를 바꾸지 않는다', () => {
    mockInitialSearch = '봄봄';
    const { result } = renderHook(() => useArticleListControls());

    act(() => jest.advanceTimersByTime(500));

    expect(result.current.search).toBe('봄봄');
    expect(mockSetSearchParam).not.toHaveBeenCalled();
  });

  it('검색어를 이어서 입력하면 입력을 멈춘 뒤 마지막 검색어만 주소에 반영한다', () => {
    const { result } = renderHook(() => useArticleListControls());

    act(() => result.current.changeSearch(createChangeEvent('봄')));
    act(() => jest.advanceTimersByTime(300));
    act(() => result.current.changeSearch(createChangeEvent('봄봄')));
    act(() => jest.advanceTimersByTime(499));

    expect(result.current.search).toBe('봄봄');
    expect(mockSetSearchParam).not.toHaveBeenCalled();

    act(() => jest.advanceTimersByTime(1));

    expect(mockSetSearchParam.mock.calls).toEqual([['봄봄']]);
    expect(result.current.search).toBe('봄봄');
  });

  it('주소의 검색어가 밖에서 사라지면 입력값도 비운다', () => {
    mockInitialSearch = '봄봄';
    const { result } = renderHook(() => useArticleListControls());

    act(() => mockChangeSearchParam(null));

    expect(result.current.search).toBe('');
  });

  it('입력을 반영하기 전에 주소의 검색어가 사라지면 입력하던 검색어를 되살리지 않는다', () => {
    mockInitialSearch = '봄';
    const { result } = renderHook(() => useArticleListControls());

    act(() => result.current.changeSearch(createChangeEvent('봄봄')));
    act(() => mockChangeSearchParam(null));
    act(() => jest.advanceTimersByTime(500));

    expect(result.current.search).toBe('');
    expect(mockSetSearchParam).not.toHaveBeenCalledWith('봄봄');
  });

  it('검색어를 바로 적용하면 지연 시간을 기다리지 않고 주소에 한 번만 반영한다', () => {
    const { result } = renderHook(() => useArticleListControls());

    act(() => result.current.changeSearch(createChangeEvent('봄봄')));
    act(() => result.current.applySearch());
    act(() => result.current.applySearch());
    act(() => jest.advanceTimersByTime(500));

    expect(mockSetSearchParam.mock.calls).toEqual([['봄봄']]);
  });
});
