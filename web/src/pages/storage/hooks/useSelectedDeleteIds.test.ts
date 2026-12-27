import { act, renderHook } from '@testing-library/react';
import { useSelectedDeleteIds } from './useSelectedDeleteIds';
import type { AllArticles } from './useFetchAllArticles';
import type { Article } from '@/types/articles';

jest.mock('@bombom/shared/env', () => ({ ENV: {} }));
jest.mock('@/libs/posthog/posthog', () => ({ trackPostHogEvent: jest.fn() }));

const createArticles = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    articleId: index + 1,
    isBookmarked: index === count - 1,
  })) as Article[];

const LOADED_ARTICLES = createArticles(2);
const ALL_ARTICLES = createArticles(5);

const createPendingFetch = () => {
  let resolveRequest: (result: AllArticles) => void = () => {};
  const fetchAllArticles = () =>
    new Promise<AllArticles>((resolve) => {
      resolveRequest = resolve;
    });

  return {
    fetchAllArticles,
    resolveArticles: () =>
      resolveRequest({ articles: ALL_ARTICLES, totalCount: 5 }),
  };
};

describe('useSelectedDeleteIds', () => {
  it('아직 불러오지 않은 글이 있으면 모두 가져와 전체 선택한다', async () => {
    const fetchAllArticles = jest
      .fn()
      .mockResolvedValue({ articles: ALL_ARTICLES, totalCount: 5 });
    const { result } = renderHook(() =>
      useSelectedDeleteIds(LOADED_ARTICLES, {
        listTotalCount: 5,
        fetchAllArticles,
      }),
    );

    await act(() => result.current.toggleSelectAll());

    expect(result.current.selectedIds).toEqual([1, 2, 3, 4, 5]);
    expect(result.current.isAllSelected).toBe(true);
    expect(result.current.hasBookmarkedArticles).toBe(true);
  });

  it('불러온 글만 모두 고르면 전체 선택으로 보지 않는다', () => {
    const { result } = renderHook(() =>
      useSelectedDeleteIds(LOADED_ARTICLES, { listTotalCount: 5 }),
    );

    act(() => result.current.toggleSelect(1));
    act(() => result.current.toggleSelect(2));

    expect(result.current.isAllSelected).toBe(false);
  });

  it('가져오는 동안 선택을 비우면 늦게 온 결과를 반영하지 않는다', async () => {
    const { fetchAllArticles, resolveArticles } = createPendingFetch();
    const { result } = renderHook(() =>
      useSelectedDeleteIds(LOADED_ARTICLES, {
        listTotalCount: 5,
        fetchAllArticles,
      }),
    );

    let request: Promise<void> = Promise.resolve();
    act(() => {
      request = result.current.toggleSelectAll();
    });
    expect(result.current.isSelectingAll).toBe(true);

    act(() => result.current.clearSelection());
    await act(async () => {
      resolveArticles();
      await request;
    });

    expect(result.current.selectedIds).toEqual([]);
    expect(result.current.isSelectingAll).toBe(false);
  });

  it('가져오는 동안 글 선택을 바꾸면 전체 선택을 취소하고 바꾼 선택을 유지한다', async () => {
    const { fetchAllArticles, resolveArticles } = createPendingFetch();
    const { result } = renderHook(() =>
      useSelectedDeleteIds(LOADED_ARTICLES, {
        listTotalCount: 5,
        fetchAllArticles,
      }),
    );
    act(() => result.current.toggleSelect(1));
    act(() => result.current.toggleSelect(2));

    let request: Promise<void> = Promise.resolve();
    act(() => {
      request = result.current.toggleSelectAll();
    });
    act(() => result.current.toggleSelect(1));
    await act(async () => {
      resolveArticles();
      await request;
    });

    expect(result.current.selectedIds).toEqual([2]);
    expect(result.current.isSelectingAll).toBe(false);
  });

  it('다른 기기에서 글을 지워 전체 개수가 줄면 새 개수를 기준으로 전체 선택한다', async () => {
    const fetchAllArticles = jest
      .fn()
      .mockResolvedValue({ articles: createArticles(4), totalCount: 4 });
    const { result } = renderHook(() =>
      useSelectedDeleteIds(LOADED_ARTICLES, {
        listTotalCount: 5,
        fetchAllArticles,
      }),
    );

    await act(() => result.current.toggleSelectAll());

    expect(result.current.totalCount).toBe(4);
    expect(result.current.isAllSelected).toBe(true);
  });

  it('가져온 글이 전체 개수보다 적으면 전체 선택으로 보지 않는다', async () => {
    const fetchAllArticles = jest
      .fn()
      .mockResolvedValue({ articles: createArticles(4), totalCount: 5 });
    const { result } = renderHook(() =>
      useSelectedDeleteIds(LOADED_ARTICLES, {
        listTotalCount: 5,
        fetchAllArticles,
      }),
    );

    await act(() => result.current.toggleSelectAll());

    expect(result.current.isAllSelected).toBe(false);
  });

  it('전체 개수가 불러온 글보다 줄어든 뒤 다시 전체 선택하면 이전 목록 대신 최신 글을 선택한다', async () => {
    const remainingArticles = createArticles(1);
    const fetchAllArticles = jest
      .fn()
      .mockResolvedValue({ articles: remainingArticles, totalCount: 1 });
    const { result } = renderHook(() =>
      useSelectedDeleteIds(LOADED_ARTICLES, {
        listTotalCount: 5,
        fetchAllArticles,
      }),
    );

    await act(() => result.current.toggleSelectAll());
    await act(() => result.current.toggleSelectAll());
    await act(() => result.current.toggleSelectAll());

    expect(fetchAllArticles).toHaveBeenCalledTimes(2);
    expect(result.current.selectedIds).toEqual([1]);
  });
});
