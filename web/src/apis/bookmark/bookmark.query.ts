import { queryOptions } from '@tanstack/react-query';
import {
  getArticleBookmarkStatus,
  getBookmarks,
  getBookmarksStatisticsNewsletters,
  type GetArticleBookmarkStatusParams,
  type GetBookmarksParams,
} from './bookmark.api';

export const bookmarkQueries = {
  bookmarks: (params?: GetBookmarksParams) =>
    queryOptions({
      queryKey: ['bookmarks', params],
      queryFn: () => getBookmarks(params),
    }),

  // 개수만 필요하므로 목록은 1개만 받는다. 뉴스레터별 통계 API보다 서버 조회가 가볍다
  bookmarkCount: () =>
    queryOptions({
      queryKey: ['bookmarks', 'count'],
      queryFn: () => getBookmarks({ size: 1 }),
      select: (bookmarks) => bookmarks.totalElements,
    }),

  articleBookmarkStatus: (params: GetArticleBookmarkStatusParams) =>
    queryOptions({
      queryKey: ['bookmarks', 'status', 'articles', params.articleId],
      queryFn: () => getArticleBookmarkStatus(params),
    }),

  bookmarksStatisticsNewsletters: () =>
    queryOptions({
      queryKey: ['bookmarks', 'statistics', 'newsletters'],
      queryFn: getBookmarksStatisticsNewsletters,
    }),
};
