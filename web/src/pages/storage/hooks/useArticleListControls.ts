import { useCallback, useMemo, useState } from 'react';
import { useDebounce } from '@/hooks/useDebounce';
import { useSearchParamState } from '@/hooks/useSearchParamState';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { Sort } from '../components/ArticleListControls/ArticleListControls.types';
import type { ChangeEvent } from 'react';

const SEARCH_DEBOUNCE_MS = 500;

// 보관함 목록의 검색·정렬·안 읽은 글 상태. 화면 구성이 다른 PC와 모바일 컨트롤이 함께 쓴다.
export const useArticleListControls = () => {
  const [searchParam, setSearchParam] = useSearchParamState('search');
  const [search, setSearch] = useState(searchParam ?? '');
  const [syncedSearchParam, setSyncedSearchParam] = useState(searchParam);
  // 전체 탭을 다시 누르는 등 주소의 검색어가 바뀌면 입력값도 맞춘다
  if (searchParam !== syncedSearchParam) {
    setSyncedSearchParam(searchParam);
    setSearch(searchParam ?? '');
  }
  const [sort, setSort] = useSearchParamState<Sort>('sort', {
    defaultValue: 'DESC',
  });
  const [unreadOnlyParam, setUnreadOnlyParam] =
    useSearchParamState<boolean>('unreadOnly');
  const hasSearch = Boolean(search || searchParam);
  const showUnreadOnly = (unreadOnlyParam ?? false) && !hasSearch;

  // 입력 후 지연 시간을 기다리지 않고 검색어를 바로 적용한다
  const applySearch = useCallback(() => {
    if ((search || null) === searchParam) return;
    setSearchParam(search || null);
  }, [search, searchParam, setSearchParam]);
  const applySearchLater = useDebounce(applySearch, SEARCH_DEBOUNCE_MS);

  const changeSearch = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      setSearch(e.target.value);
      applySearchLater();
    },
    [applySearchLater],
  );

  const changeSort = useCallback(
    (value: Sort) => {
      if (sort !== value)
        trackPostHogEvent('storage_sort_changed', {
          direction: value === 'DESC' ? 'newest' : 'oldest',
        });
      setSort(value);
    },
    [setSort, sort],
  );

  const toggleUnreadOnly = useCallback(() => {
    trackPostHogEvent('storage_filter_changed', {
      step: 'unread',
      enabled: !showUnreadOnly,
    });
    setUnreadOnlyParam((prev) => (prev ? null : true));
  }, [setUnreadOnlyParam, showUnreadOnly]);

  return useMemo(
    () => ({
      search,
      sort,
      hasSearch,
      showUnreadOnly,
      changeSearch,
      applySearch,
      changeSort,
      toggleUnreadOnly,
    }),
    [
      search,
      sort,
      hasSearch,
      showUnreadOnly,
      changeSearch,
      applySearch,
      changeSort,
      toggleUnreadOnly,
    ],
  );
};
