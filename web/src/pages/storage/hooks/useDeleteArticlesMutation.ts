import { toast } from '@bombom/shared/ui-web';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { deleteArticle } from '@/apis/articles/articles.api';
import {
  isStorageNormalArticleListQueryKey,
  syncDeletedArticleCaches,
} from '@/apis/articles/articles.cache';
import { queries } from '@/apis/queries';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { formatDate } from '@/utils/date';

export const useDeleteArticlesMutation = (
  deleteType: 'today' | 'article' | 'bookmark' = 'article',
) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (articleIds: number[]) =>
      deleteArticle({ articleIds: articleIds }),
    onSuccess: (_, articleIds) => {
      trackPostHogEvent('article_deleted', {
        count: articleIds.length,
        section: deleteType === 'article' ? 'storage' : deleteType,
      });
      toast.success(
        t('storage.selection.deleted', { count: articleIds.length }),
      );
      syncDeletedArticleCaches(queryClient, articleIds);

      if (deleteType === 'today') {
        queryClient.invalidateQueries({
          queryKey: queries.articles({ date: formatDate(new Date(), '-') })
            .queryKey,
        });
      } else if (deleteType === 'article') {
        queryClient.invalidateQueries({
          predicate: (query) =>
            isStorageNormalArticleListQueryKey(query.queryKey),
          refetchType: 'active',
        });
      }
    },
    onError: () => {
      toast.error(t('storage.selection.deleteError'));
    },
  });
};
