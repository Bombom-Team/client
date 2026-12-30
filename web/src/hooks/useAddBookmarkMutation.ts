import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateArticleBookmarkStatus } from '@/apis/articles/articles.cache';
import { postBookmark } from '@/apis/bookmark/bookmark.api';
import { queries } from '@/apis/queries';
import { trackAction } from '@/libs/posthog/actions';

export const useAddBookmarkMutation = ({
  articleId,
}: {
  articleId: number;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    meta: trackAction('bookmark_added', { article_id: articleId }),
    mutationFn: () => postBookmark({ articleId }),
    onSuccess: () => {
      updateArticleBookmarkStatus(queryClient, articleId, true);
      queryClient.invalidateQueries({
        queryKey: queries.articleBookmarkStatus({ articleId }).queryKey,
      });
      queryClient.invalidateQueries({
        queryKey: queries.bookmarkCount().queryKey,
      });
    },
  });
};
