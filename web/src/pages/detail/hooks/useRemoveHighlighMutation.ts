import { toast } from '@bombom/shared/ui-web';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { t } from 'i18next';
import { removeHighlightFromDOM } from '../utils/highlight';
import { deleteHighlight } from '@/apis/highlight/highlight.api';
import { queries } from '@/apis/queries';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { DeleteHighlightParams } from '@/apis/highlight/highlight.api';

interface UseRemoveHighlightMutationParams {
  articleId: number;
}

export const useRemoveHighlightMutation = ({
  articleId,
}: UseRemoveHighlightMutationParams) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
    }: DeleteHighlightParams & {
      trigger?: 'toolbar' | 'panel';
      hasMemo?: boolean;
    }) => deleteHighlight({ id }),
    // 응답이 오기 전에 다른 글로 넘어가도 요청한 글의 목록을 갱신하도록 글 id를 기억한다.
    onMutate: () => ({ articleId }),
    onSuccess: (_, params, mutatedArticle) => {
      trackPostHogEvent('highlight_deleted', {
        article_id: mutatedArticle.articleId,
        highlight_id: params.id,
        persistence: 'server',
        trigger: params.trigger,
        has_memo: params.hasMemo,
      });
      removeHighlightFromDOM(params.id);
      queryClient.invalidateQueries({
        queryKey: queries.articleHighlights({
          articleId: mutatedArticle.articleId,
        }).queryKey,
      });
    },
    onError: () => {
      toast.error(t('detail.highlight.removeFailed'));
    },
  });
};
