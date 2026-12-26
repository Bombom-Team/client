import { act, renderHook } from '@testing-library/react';
import { useSelectedDeleteIds } from './useSelectedDeleteIds';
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

describe('useSelectedDeleteIds', () => {
  it('아직 불러오지 않은 글이 있으면 모두 가져와 전체 선택한다', async () => {
    const fetchAllArticles = jest.fn().mockResolvedValue(ALL_ARTICLES);
    const { result } = renderHook(() =>
      useSelectedDeleteIds(LOADED_ARTICLES, {
        totalCount: 5,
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
      useSelectedDeleteIds(LOADED_ARTICLES, { totalCount: 5 }),
    );

    act(() => result.current.toggleSelect(1));
    act(() => result.current.toggleSelect(2));

    expect(result.current.isAllSelected).toBe(false);
  });

  it('가져오는 동안 선택을 비우면 늦게 온 결과를 반영하지 않는다', async () => {
    let resolveArticles: (articles: Article[]) => void = () => {};
    const fetchAllArticles = () =>
      new Promise<Article[]>((resolve) => {
        resolveArticles = resolve;
      });
    const { result } = renderHook(() =>
      useSelectedDeleteIds(LOADED_ARTICLES, {
        totalCount: 5,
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
      resolveArticles(ALL_ARTICLES);
      await request;
    });

    expect(result.current.selectedIds).toEqual([]);
    expect(result.current.isSelectingAll).toBe(false);
  });
});
