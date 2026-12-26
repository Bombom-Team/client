import { useInfiniteQuery } from '@tanstack/react-query';
import { getAppliedArticlesQuery } from '../utils/getAppliedArticlesQuery';
import { queries } from '@/apis/queries';
import type { GetStorageArticlesParams } from '@/apis/articles/articles.api';

const useInfiniteArticles = (params: GetStorageArticlesParams) => {
  const query = getAppliedArticlesQuery(params);

  return useInfiniteQuery(
    query.type === 'search'
      ? queries.infiniteArticlesWithSearch(query.params)
      : queries.infiniteArticles(query.params),
  );
};

export default useInfiniteArticles;
