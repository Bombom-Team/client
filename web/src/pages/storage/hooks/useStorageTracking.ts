import { isValidKeyword } from '../utils/isValidKeyword';
import { useListId } from '@/libs/posthog/useListId';
import { useLoadMoreTracking } from '@/libs/posthog/useLoadMoreTracking';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import type { GetStorageArticlesParams } from '@/apis/articles/articles.api';

export const useStorageTracking = (
  params: GetStorageArticlesParams,
  articles: { totalElements?: number } | undefined,
  loadedPageCount = 1,
) => {
  const keyword = params.keyword?.trim() ?? '';
  const listId = useListId([
    keyword,
    params.newsletterId,
    params.unreadOnly,
    params.sort,
  ]);
  const fields = { list_id: listId, result_count: articles?.totalElements };
  const valid = !keyword || isValidKeyword(keyword);
  useTrackedView(
    'storage_viewed',
    { count: articles?.totalElements },
    !!articles && valid,
  );
  useTrackedView(
    'storage_search_performed',
    { ...fields, query_length: Math.ceil(keyword.length / 5) * 5 },
    !!articles && !!keyword && valid,
  );
  useTrackedView(
    'screen_state_viewed',
    { state: 'blocked', step: 'search', list_id: listId },
    !valid,
  );
  useLoadMoreTracking({
    listKey: listId ?? '',
    pageCount: articles && valid ? loadedPageCount : 0,
    properties: { list_id: listId, section: 'storage' },
  });
  return listId;
};
