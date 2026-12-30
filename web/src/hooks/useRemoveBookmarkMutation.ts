import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateArticleBookmarkStatus } from '@/apis/articles/articles.cache';
import { deleteBookmark } from '@/apis/bookmark/bookmark.api';
import { queries } from '@/apis/queries';
import { trackAction } from '@/libs/posthog/actions';

export const useRemoveBookmarkMutation = ({
  articleId,
}: {
  articleId: number;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    meta: trackAction('bookmark_removed', { article_id: articleId }),
    mutationFn: () => deleteBookmark({ articleId }),
    onSuccess: () => {
      updateArticleBookmarkStatus(queryClient, articleId, false);
      queryClient.invalidateQueries({
        queryKey: queries.articleBookmarkStatus({ articleId }).queryKey,
      });
      queryClient.invalidateQueries({
        queryKey: queries.bookmarkCount().queryKey,
      });
    },
  });
};
