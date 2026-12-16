import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { useAddHighlightMutation } from './useAddHighlightMutation';
import { addHighlightToDOM } from '../utils/highlight';
import { postHighlight } from '@/apis/highlight/highlight.api';
import { logHighlight } from '@/libs/sentry/highlightLog';
import type {
  PostHighlightParams,
  PostHighlightResponse,
} from '@/apis/highlight/highlight.api';
import type { PropsWithChildren } from 'react';

jest.mock('@bombom/shared/ui-web', () => ({ toast: { error: jest.fn() } }));
jest.mock('@/apis/highlight/highlight.api', () => ({
  postHighlight: jest.fn(),
}));
jest.mock('@/apis/queries', () => ({
  queries: {
    articleHighlights: ({ articleId }: { articleId: number }) => ({
      queryKey: ['articles', 'highlights', articleId],
    }),
  },
}));
jest.mock('../utils/highlight', () => ({ addHighlightToDOM: jest.fn() }));
jest.mock('@/libs/sentry/highlightLog', () => ({
  ...jest.requireActual('@/libs/sentry/highlightLog'),
  logHighlight: jest.fn(),
}));

const HIGHLIGHT_PARAMS: PostHighlightParams = {
  articleId: 1,
  color: '#FFD6C2',
  text: '형광펜',
  location: {
    startXPath: './p[1]',
    startOffset: 0,
    endXPath: './p[1]',
    endOffset: 3,
  },
};

const renderAddHighlightMutation = (
  onHighlightAdded?: (highlightId: number) => void,
) => {
  const queryClient = new QueryClient();
  const contentRef = { current: document.createElement('div') };
  const wrapper = ({ children }: PropsWithChildren) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  return renderHook(
    ({ articleId }) =>
      useAddHighlightMutation({ articleId, contentRef, onHighlightAdded }),
    { wrapper, initialProps: { articleId: 1 } },
  );
};

// 테스트가 원하는 시점에 저장 응답을 돌려준다.
const mockPendingPostHighlight = () => {
  let resolveResponse: (response: PostHighlightResponse) => void = () => {};
  jest.mocked(postHighlight).mockReturnValue(
    new Promise((resolve) => {
      resolveResponse = resolve;
    }),
  );

  return () => resolveResponse({ ...HIGHLIGHT_PARAMS, articleId: 1, id: 10 });
};

const ADD_VARIABLES = {
  params: HIGHLIGHT_PARAMS,
  trigger: 'highlight' as const,
};

describe('useAddHighlightMutation', () => {
  it('저장 응답이 오면 보고 있는 글에 형광펜을 그린다', async () => {
    const respond = mockPendingPostHighlight();
    const { result } = renderAddHighlightMutation();

    act(() => result.current.mutate(ADD_VARIABLES));
    await act(async () => respond());

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(addHighlightToDOM).toHaveBeenCalledTimes(1);
  });

  it('저장 응답 뒤 본문에 그려졌는지 글자 내용 없이 기록한다', async () => {
    const respond = mockPendingPostHighlight();
    const { result } = renderAddHighlightMutation();

    act(() => result.current.mutate(ADD_VARIABLES));
    await act(async () => respond());

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(logHighlight).toHaveBeenCalledWith(
      'highlight.add.drawn',
      expect.objectContaining({
        articleId: 1,
        highlightId: 10,
        drawn: false,
        markCount: 0,
        isSameArticle: true,
        hasContentRef: true,
      }),
    );
    expect(JSON.stringify(jest.mocked(logHighlight).mock.calls)).not.toContain(
      HIGHLIGHT_PARAMS.text,
    );
  });

  it('저장에 실패하면 상태 코드를 기록한다', async () => {
    jest
      .mocked(postHighlight)
      .mockRejectedValue(Object.assign(new Error('fail'), { status: 500 }));
    const { result } = renderAddHighlightMutation();

    act(() => result.current.mutate(ADD_VARIABLES));

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(logHighlight).toHaveBeenCalledWith(
      'highlight.add.error',
      expect.objectContaining({
        articleId: 1,
        status: 500,
        errorName: 'Error',
      }),
    );
  });

  it('보고 있는 글에 저장되면 저장된 형광펜 id를 알린다', async () => {
    const respond = mockPendingPostHighlight();
    const onHighlightAdded = jest.fn();
    const { result } = renderAddHighlightMutation(onHighlightAdded);

    act(() => result.current.mutate(ADD_VARIABLES));
    await act(async () => respond());

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(onHighlightAdded).toHaveBeenCalledWith(10);
  });

  it('저장 응답이 오기 전에 다른 글로 넘어가면 형광펜을 그리지 않는다', async () => {
    const respond = mockPendingPostHighlight();
    const { result, rerender } = renderAddHighlightMutation();

    act(() => result.current.mutate(ADD_VARIABLES));
    rerender({ articleId: 2 });
    await act(async () => respond());

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(addHighlightToDOM).not.toHaveBeenCalled();
  });
});
