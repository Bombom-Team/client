import { toast } from '@bombom/shared/ui-web';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { t } from 'i18next';
import { patchArticleRead } from '@/apis/articles/articles.api';
import {
  syncReadArticleUnreadOnlyStorageCaches,
  updateArticleReadStatus,
} from '@/apis/articles/articles.cache';
import { queries } from '@/apis/queries';
import { trackRetentionEvent } from '@/libs/googleAnalytics/retentionEvents';
import { trackPostHogEvent } from '@/libs/posthog/posthog';

interface UseArticleAsReadMutationParams {
  articleId: number;
  newsletterCategory?: string;
}

const useArticleAsReadMutation = ({
  articleId,
  newsletterCategory,
}: UseArticleAsReadMutationParams) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => patchArticleRead({ id: articleId }),
    onSuccess: async (data) => {
      // 너무 빠른 읽기로 읽기 카운트가 적립되지 않은 경우 천천히 읽기를 안내한다.
      if (data?.readCountTokenConsumed === false) {
        toast.info(t('detail.readTooFast'));
      }

      if (data?.readCountTokenConsumed === true) {
        trackRetentionEvent('article_read_completed', {
          ...(newsletterCategory && {
            newsletter_category: newsletterCategory,
          }),
        });
      }

      void syncReadArticleUnreadOnlyStorageCaches(queryClient);

      try {
        await queryClient.invalidateQueries(
          { queryKey: queries.articleById({ id: articleId }).queryKey },
          { throwOnError: true },
        );
        const article = queryClient.getQueryData(
          queries.articleById({ id: articleId }).queryKey,
        );
        const state = queryClient.getQueryState(
          queries.articleById({ id: articleId }).queryKey,
        );
        if (article?.isRead && !state?.isInvalidated) {
          trackPostHogEvent('article_read_completed', {
            article_id: articleId,
          });
        }
      } catch {
        // 서버의 읽음 상태를 확인하지 못하면 이벤트를 보내지 않는다.
      }
      updateArticleReadStatus(queryClient, articleId);
    },
  });
};

export default useArticleAsReadMutation;
