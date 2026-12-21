import { getVisit, newTrackingId } from './context';
import { trackPostHogEvent } from './posthog';

interface StartMemoEditParams {
  highlightId: number;
  articleId?: number;
  original: string;
  isLocal: boolean;
}

export type MemoSaveCallback = (isSaved: boolean) => void;

// 편집 중의 문자열 비교는 이 클로저 안에서만 한다. 저장 순서가 뒤바뀌어도 마지막 성공만 남긴다.
export const startMemoEdit = ({
  highlightId,
  articleId,
  original,
  isLocal,
}: StartMemoEditParams) => {
  const fields = {
    highlight_id: highlightId,
    article_id: articleId,
    persistence: isLocal ? ('local' as const) : ('server' as const),
    content_type: isLocal ? ('guide' as const) : ('article' as const),
    attempt_id: newTrackingId(),
    view_id: getVisit()?.id,
  };
  const getResultEvent = (value: string) => {
    if (!value) return 'memo_deleted';
    return original ? 'memo_updated' : 'memo_created';
  };

  trackPostHogEvent('memo_started', { ...fields, is_edit: !!original });
  let saved = original;
  let pendingCount = 0;
  let lastSequence = 0;
  let savedSequence = 0;
  let isEnded = false;

  const flush = () => {
    if (!isEnded || pendingCount > 0 || saved === original) return;
    trackPostHogEvent(getResultEvent(saved), fields);
  };

  return {
    save: (value: string): MemoSaveCallback => {
      pendingCount += 1;
      lastSequence += 1;
      const sequence = lastSequence;
      return (isSaved) => {
        pendingCount -= 1;
        if (!isSaved) {
          trackPostHogEvent('action_failed', {
            ...fields,
            action: getResultEvent(value),
          });
        } else if (sequence > savedSequence) {
          savedSequence = sequence;
          saved = value;
        }
        flush();
      };
    },
    end: () => {
      if (isEnded) return;
      isEnded = true;
      flush();
    },
  };
};
