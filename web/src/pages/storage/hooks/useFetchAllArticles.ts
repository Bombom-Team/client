import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { isValidKeyword } from '../utils/isValidKeyword';
import { queries } from '@/apis/queries';
import type { GetStorageArticlesParams } from '@/apis/articles/articles.api';
import type { Article } from '@/types/articles';

const FETCH_ALL_PAGE_SIZE = 500;

// 무한 스크롤로 아직 불러오지 않은 글까지, 지금 필터에 맞는 글을 모두 가져온다
export const useFetchAllArticles = (params: GetStorageArticlesParams) => {
  const queryClient = useQueryClient();

  return useCallback(async (): Promise<Article[]> => {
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

    const fetchFrom = async (page: number): Promise<Article[]> => {
      const response = await fetchPage(page);
      const articles = response?.content ?? [];
      if (!response || response.last || articles.length === 0) return articles;

      return [...articles, ...(await fetchFrom(page + 1))];
    };

    const articles = await fetchFrom(0);

    return [
      ...new Map(
        articles.map((article) => [article.articleId, article]),
      ).values(),
    ];
  }, [params, queryClient]);
};
