import { toast } from '@bombom/shared/ui-web';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { t } from 'i18next';
import { addHighlightToDOM } from '../utils/highlight';
import { postHighlight } from '@/apis/highlight/highlight.api';
import { queries } from '@/apis/queries';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import {
  countHighlightMarks,
  getErrorLogAttributes,
  logHighlight,
} from '@/libs/sentry/highlightLog';
import type { Highlight } from '../types/highlight';
import type { PostHighlightParams } from '@/apis/highlight/highlight.api';
import type { RefObject } from 'react';

interface UseAddHighlightMutationParams {
  articleId: number;
  contentRef: RefObject<HTMLDivElement | null>;
  // 보고 있는 글에 형광펜이 저장되면 목록을 다시 불러오기 전에 알린다.
  onHighlightAdded?: (highlightId: number) => void;
}

export const useAddHighlightMutation = ({
  articleId,
  contentRef,
  onHighlightAdded,
}: UseAddHighlightMutationParams) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      params,
    }: {
      params: PostHighlightParams;
      trigger: 'memo' | 'highlight';
    }) => postHighlight(params),
    // 요청부터 응답까지 걸린 시간을 남기려고 시작 시각을 기억한다.
    onMutate: () => ({ requestedAt: Date.now() }),
    onSuccess: (addedHighlight, { trigger }, context) => {
      trackPostHogEvent('highlight_created', {
        article_id: addedHighlight.articleId,
        highlight_id: addedHighlight.id,
        persistence: 'server',
        trigger,
      });
      const contentEl = contentRef.current;
      const isSameArticle = addedHighlight.articleId === articleId;

      // 응답이 오기 전에 다른 글로 넘어갔으면 지금 보이는 글에는 그리지 않는다.
      if (contentEl && isSameArticle) {
        addHighlightToDOM(contentEl, addedHighlight as Highlight);
        onHighlightAdded?.(addedHighlight.id);
      }

      const markCount = countHighlightMarks(contentEl, addedHighlight.id);
      logHighlight('highlight.add.drawn', {
        articleId: addedHighlight.articleId,
        highlightId: addedHighlight.id,
        drawn: markCount > 0,
        markCount,
        isSameArticle,
        hasContentRef: !!contentEl,
        durationMs: context ? Date.now() - context.requestedAt : -1,
      });

      queryClient.invalidateQueries({
        queryKey: queries.articleHighlights({
          articleId: addedHighlight.articleId,
        }).queryKey,
      });
    },
    onError: (error, { params }, context) => {
      logHighlight('highlight.add.error', {
        articleId: params.articleId ?? articleId,
        ...getErrorLogAttributes(error),
        durationMs: context ? Date.now() - context.requestedAt : -1,
      });
      toast.error(t('detail.highlight.saveFailed'));
    },
  });
};
