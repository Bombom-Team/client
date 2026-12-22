import { isIOS, isWebView } from '@bombom/shared/ui-web';
// eslint-disable-next-line import/named
import { logger } from '@sentry/react';

/**
 * 형광펜 동작을 Sentry Logs로 남긴다.
 * 개인정보를 남기지 않도록 글자 내용·메모는 넣지 않고 글자 수·불리언·id만 받는다.
 */
type HighlightLogAttributes = {
  'highlight.add.click': {
    articleId: number;
    // 툴바 상태 ('new' | 'existing' | 'none')
    mode: string;
    // 형광펜 버튼과 메모 버튼 중 어느 쪽으로 칠했는지
    trigger: 'highlight' | 'memo';
    // 화면에서 선택된 글자 수
    selectionLength: number;
    // 저장하려는 범위의 글자 수 (범위를 만들지 못했으면 0)
    savedTextLength: number;
    hasSavedSelection: boolean;
  };
  'highlight.add.drawn': {
    articleId: number;
    highlightId: number;
    drawn: boolean;
    markCount: number;
    isSameArticle: boolean;
    hasContentRef: boolean;
    durationMs: number;
  };
  'highlight.add.error': {
    articleId: number;
    status: number | null;
    errorName: string;
    durationMs: number;
  };
  'highlight.restore.missing': {
    articleId: number;
    highlightId: number;
  };
  'highlight.remove': {
    articleId: number;
    highlightId: number;
    source: 'toolbar' | 'memo_panel';
  };
};

export type HighlightLogEvent = keyof HighlightLogAttributes;

const getLogLevel = <T extends HighlightLogEvent>(
  event: T,
  attributes: HighlightLogAttributes[T],
) => {
  if (event === 'highlight.add.error') return 'error';
  if (event === 'highlight.restore.missing') return 'warn';
  if (
    event === 'highlight.add.drawn' &&
    !(attributes as HighlightLogAttributes['highlight.add.drawn']).drawn
  ) {
    return 'warn';
  }
  return 'info';
};

const getPlatformAttributes = () => {
  try {
    return { isIOS: isIOS(), isWebView: isWebView() };
  } catch {
    return {};
  }
};

export const logHighlight = <T extends HighlightLogEvent>(
  event: T,
  attributes: HighlightLogAttributes[T],
) => {
  // 기록이 실패해도 형광펜 동작에는 영향을 주지 않는다.
  try {
    logger[getLogLevel(event, attributes)](event, {
      ...attributes,
      ...getPlatformAttributes(),
    });
  } catch {
    // noop
  }
};

/**
 * 본문(root)에 그려진 형광펜 mark 개수
 */
export const countHighlightMarks = (
  root: ParentNode | null | undefined,
  highlightId: number,
) =>
  root?.querySelectorAll(`mark[data-highlight-id="${highlightId}"]`).length ??
  0;

/**
 * 오류에서 개인정보가 없는 정보(상태 코드·오류 이름)만 꺼낸다.
 */
export const getErrorLogAttributes = (error: unknown) => {
  const status =
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    typeof error.status === 'number'
      ? error.status
      : null;
  const errorName = error instanceof Error ? error.name : typeof error;

  return { status, errorName };
};
