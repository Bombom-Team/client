import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useSearchParamState } from '@/hooks/useSearchParamState';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { Sort } from '../components/ArticleListControls/ArticleListControls.types';
import type { ChangeEvent } from 'react';

const SEARCH_DEBOUNCE_MS = 500;

// 보관함 목록의 검색·정렬·안 읽은 글 상태. 화면 구성이 다른 PC와 모바일 컨트롤이 함께 쓴다.
export const useArticleListControls = () => {
  const [searchParam, setSearchParam] = useSearchParamState('search');
  const [search, setSearch] = useState(searchParam ?? '');
  const [sort, setSort] = useSearchParamState<Sort>('sort', {
    defaultValue: 'DESC',
  });
  const [unreadOnlyParam, setUnreadOnlyParam] =
    useSearchParamState<boolean>('unreadOnly');
  const hasSearch = Boolean(search || searchParam);
  const showUnreadOnly = (unreadOnlyParam ?? false) && !hasSearch;
  const debouncedSearchInput = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);

  const changeSearch = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  }, []);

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

  useEffect(() => {
    setSearchParam(debouncedSearchInput || null);
  }, [debouncedSearchInput, setSearchParam]);

  useEffect(() => {
    setSearch(searchParam ?? '');
  }, [searchParam]);

  return useMemo(
    () => ({
      search,
      sort,
      hasSearch,
      showUnreadOnly,
      changeSearch,
      changeSort,
      toggleUnreadOnly,
    }),
    [
      search,
      sort,
      hasSearch,
      showUnreadOnly,
      changeSearch,
      changeSort,
      toggleUnreadOnly,
    ],
  );
};
