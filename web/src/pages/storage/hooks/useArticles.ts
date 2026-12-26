import { useQuery } from '@tanstack/react-query';
import { getAppliedArticlesQuery } from '../utils/getAppliedArticlesQuery';
import { queries } from '@/apis/queries';
import type { GetStorageArticlesParams } from '@/apis/articles/articles.api';

const useArticles = (params: GetStorageArticlesParams) => {
  const query = getAppliedArticlesQuery(params);

  return useQuery(
    query.type === 'search'
      ? queries.storageArticlesWithSearch(query.params)
      : queries.storageArticles(query.params),
  );
};

export default useArticles;
