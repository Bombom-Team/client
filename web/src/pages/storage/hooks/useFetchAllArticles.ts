import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { isValidKeyword } from '../utils/isValidKeyword';
import { queries } from '@/apis/queries';
import type { GetStorageArticlesParams } from '@/apis/articles/articles.api';
import type { Article } from '@/types/articles';

const FETCH_ALL_PAGE_SIZE = 500;

export interface AllArticles {
  articles: Article[];
  /** 서버가 마지막 응답에서 알려 준 개수. 가져오는 사이 목록이 바뀌면 articles보다 클 수 있다 */
  totalCount: number;
}

// 무한 스크롤로 아직 불러오지 않은 글까지, 지금 필터에 맞는 글을 모두 가져온다
export const useFetchAllArticles = (params: GetStorageArticlesParams) => {
  const queryClient = useQueryClient();

  return useCallback(async (): Promise<AllArticles> => {
    const { keyword, unreadOnly, date, ...commonParams } = params;

    const fetchPage = (page: number) => {
      const pageParams = { ...commonParams, page, size: FETCH_ALL_PAGE_SIZE };

      return isValidKeyword(keyword)
        ? queryClient.fetchQuery({
            ...queries.storageArticlesWithSearch({ keyword, ...pageParams }),
            staleTime: 0,
          })
        : queryClient.fetchQuery({
            ...queries.storageArticles({ unreadOnly, date, ...pageParams }),
            staleTime: 0,
          });
    };

    const fetchFrom = async (page: number): Promise<AllArticles> => {
      const response = await fetchPage(page);
      const articles = response?.content ?? [];
      const totalCount = response?.totalElements ?? articles.length;
      if (!response || response.last || articles.length === 0) {
        return { articles, totalCount };
      }

      const rest = await fetchFrom(page + 1);
      return {
        articles: [...articles, ...rest.articles],
        totalCount: rest.totalCount,
      };
    };

    const { articles, totalCount } = await fetchFrom(0);

    return {
      articles: [
        ...new Map(
          articles.map((article) => [article.articleId, article]),
        ).values(),
      ],
      totalCount,
    };
  }, [params, queryClient]);
};
