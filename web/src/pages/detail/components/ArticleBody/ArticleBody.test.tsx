import { theme } from '@bombom/shared/theme';
import { toast } from '@bombom/shared/ui-web';
import { ThemeProvider } from '@emotion/react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import ArticleBody from './ArticleBody';
import { useHighlights } from '../../hooks/useHighlights';
import type { ArticleFontSizePercentage } from '../../constants/articleFontSize';
import type { Highlight } from '../../types/highlight';
import type { RefObject } from 'react';

jest.mock('@bombom/shared/ui-web', () => ({
  toast: { error: jest.fn() },
  useModal: () => ({
    modalRef: { current: null },
    openModal: jest.fn(),
    closeModal: jest.fn(),
    isOpen: false,
  }),
}));
jest.mock('@tanstack/react-query', () => ({
  useQuery: () => ({ data: undefined }),
}));
jest.mock('@tanstack/react-router', () => ({
  useNavigate: () => jest.fn(),
}));
jest.mock('@/apis/queries', () => ({
  queries: {
    contentByArticleId: () => ({}),
    answerByArticleId: () => ({}),
  },
}));
jest.mock('@/libs/googleAnalytics/gaEvents', () => ({ trackEvent: jest.fn() }));
const mockGetSelectionRange = jest.fn<Range | null, []>(() => null);
const mockAddHighlight = jest.fn();
let mockShowToolbar: (params: {
  position: { x: number; y: number };
  mode: 'new';
}) => void = () => {};
jest.mock('./useFloatingToolbarSelection', () => ({
  useFloatingToolbarSelection: ({
    onShow,
  }: {
    onShow: typeof mockShowToolbar;
  }) => {
    mockShowToolbar = onShow;
    return {
      getSelectionRange: mockGetSelectionRange,
      activeHighlightId: null,
    };
  },
}));
jest.mock('../../hooks/useHighlights', () => ({ useHighlights: jest.fn() }));
jest.mock('../../hooks/useAddHighlightMutation', () => ({
  useAddHighlightMutation: () => ({ mutate: mockAddHighlight }),
}));
jest.mock('../../hooks/useRemoveHighlighMutation', () => ({
  useRemoveHighlightMutation: () => ({ mutate: jest.fn() }),
}));
jest.mock('../../hooks/useUpdateHighlightMutation', () => ({
  useUpdateHighlightMutation: () => ({ mutate: jest.fn() }),
}));
jest.mock('../../hooks/useExternalLinkHandler', () => ({
  useExternalLinkHandler: jest.fn(),
}));
jest.mock('../../hooks/useMaeilMailAnswerButton', () => ({
  useMaeilMailAnswerButton: jest.fn(),
}));
jest.mock('../FloatingToolbar/FloatingToolbar', () => ({
  __esModule: true,
  default: ({
    onHighlightButtonClick,
    onMemoButtonClick,
  }: {
    onHighlightButtonClick: () => void;
    onMemoButtonClick: () => void;
  }) => (
    <>
      <button onClick={onHighlightButtonClick}>하이라이트</button>
      <button onClick={onMemoButtonClick}>메모</button>
    </>
  ),
}));
jest.mock('../MaeilMailAnswerModal/MaeilMailAnswerModal', () => () => null);
jest.mock('../MemoPanel/MemoPanel', () => () => null);

const ARTICLE_CONTENT = '<p>첫 번째 문단입니다.</p><p>두 번째 문단입니다.</p>';

const createHighlight = (id: number, paragraphIndex: number): Highlight => ({
  id,
  articleId: 1,
  color: '#FFD6C2',
  text: '번째',
  location: {
    startXPath: `./p[${paragraphIndex}]`,
    startOffset: 2,
    endXPath: `./p[${paragraphIndex}]`,
    endOffset: 4,
  },
});

const FIRST_HIGHLIGHT = createHighlight(1, 1);
const SECOND_HIGHLIGHT = createHighlight(2, 2);

const mockHighlightList = (highlights: Highlight[]) => {
  jest.mocked(useHighlights).mockReturnValue({
    highlights,
    isHighlightQuerySettled: true,
    isHighlightLoaded: true,
  });
};

const renderArticleBody = (
  contentRef: RefObject<HTMLDivElement | null>,
  fontSizePercentage: ArticleFontSizePercentage = 100,
  highlightId?: number,
  hasSavedEntryPosition = false,
) => (
  <ThemeProvider theme={theme}>
    <ArticleBody
      contentRef={contentRef}
      articleId={1}
      highlightId={highlightId}
      hasSavedEntryPosition={hasSavedEntryPosition}
      articleTitle="제목"
      newsletterName="뉴스레터"
      articleContent={ARTICLE_CONTENT}
      fontSizePercentage={fontSizePercentage}
    />
  </ThemeProvider>
);

const getHighlightIds = (contentRef: RefObject<HTMLDivElement | null>) =>
  Array.from(
    contentRef.current?.querySelectorAll('mark[data-highlight-id]') ?? [],
  ).map((mark) => Number((mark as HTMLElement).dataset.highlightId));

describe('ArticleBody 형광펜 복원', () => {
  beforeAll(() => {
    // jsdom에는 ResizeObserver가 없다.
    window.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  });

  it('형광펜 목록을 불러오면 본문에 그리고, 글자 크기를 바꿔도 유지한다', () => {
    const contentRef = createRef<HTMLDivElement>();
    mockHighlightList([FIRST_HIGHLIGHT, SECOND_HIGHLIGHT]);

    const { rerender } = render(renderArticleBody(contentRef));
    rerender(renderArticleBody(contentRef, 130));

    expect(getHighlightIds(contentRef)).toEqual([1, 2]);
  });

  it('캐시에 없던 밑줄을 재조회로 복원하면 해당 문장으로 한 번만 이동한다', async () => {
    const contentRef = createRef<HTMLDivElement>();
    const scroll = jest.fn();
    const originalScroll = Element.prototype.scrollIntoView;
    const originalAnimate = Element.prototype.animate;
    Element.prototype.scrollIntoView = scroll;
    Element.prototype.animate = jest.fn();
    const nextFrame = () =>
      new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    try {
      jest.mocked(useHighlights).mockReturnValue({
        highlights: [FIRST_HIGHLIGHT],
        isHighlightLoaded: true,
        isHighlightQuerySettled: false,
      });
      const { rerender } = render(renderArticleBody(contentRef, 100, 2));
      await nextFrame();
      expect(scroll).not.toHaveBeenCalled();
      mockHighlightList([FIRST_HIGHLIGHT, SECOND_HIGHLIGHT]);
      rerender(renderArticleBody(contentRef, 100, 2));
      await nextFrame();
      expect(scroll.mock.contexts[0]).toBe(
        contentRef.current?.querySelector('mark[data-highlight-id="2"]'),
      );
      mockHighlightList([SECOND_HIGHLIGHT]);
      rerender(renderArticleBody(contentRef, 100, 2));
      await nextFrame();
      expect(scroll).toHaveBeenCalledTimes(1);
    } finally {
      Element.prototype.scrollIntoView = originalScroll;
      Element.prototype.animate = originalAnimate;
    }
  });

  it.each(['방문 기록 복귀', '조회 중 휠 입력'])(
    '%s 후에는 밑줄로 자동 이동하지 않는다',
    async (scenario) => {
      const contentRef = createRef<HTMLDivElement>();
      const returning = scenario === '방문 기록 복귀';
      const original = Element.prototype.scrollIntoView;
      Element.prototype.scrollIntoView = jest.fn();
      try {
        jest.mocked(useHighlights).mockReturnValue({
          highlights: [],
          isHighlightLoaded: false,
          isHighlightQuerySettled: false,
        });
        const { rerender } = render(
          renderArticleBody(contentRef, 100, 2, returning),
        );
        if (!returning)
          window.dispatchEvent(new WheelEvent('wheel', { deltaY: 50 }));
        mockHighlightList([SECOND_HIGHLIGHT]);
        rerender(renderArticleBody(contentRef, 100, 2, returning));
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => resolve()),
        );
        expect(getHighlightIds(contentRef)).toEqual([2]);
        expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
      } finally {
        Element.prototype.scrollIntoView = original;
      }
    },
  );

  it('목록이 갱신되어 형광펜이 빠지면 본문에서도 지운다', () => {
    const contentRef = createRef<HTMLDivElement>();
    mockHighlightList([FIRST_HIGHLIGHT, SECOND_HIGHLIGHT]);
    const { rerender } = render(renderArticleBody(contentRef));

    mockHighlightList([SECOND_HIGHLIGHT]);
    rerender(renderArticleBody(contentRef));

    expect(getHighlightIds(contentRef)).toEqual([2]);
  });
});

describe('ArticleBody 형광펜 추가', () => {
  const openNewToolbar = () =>
    act(() => mockShowToolbar({ position: { x: 0, y: 0 }, mode: 'new' }));

  const selectWholeParagraph = (
    contentRef: RefObject<HTMLDivElement | null>,
  ) => {
    const paragraph = contentRef.current?.querySelector('p');
    const range = document.createRange();
    if (paragraph) range.selectNodeContents(paragraph);
    return range;
  };

  beforeEach(() => {
    mockHighlightList([]);
  });

  it.each([
    ['하이라이트', 'highlight'],
    ['메모', 'memo'],
  ])(
    '%s 버튼을 누르면 누른 시점의 선택 범위 전체를 저장한다',
    (buttonName, trigger) => {
      const contentRef = createRef<HTMLDivElement>();
      render(renderArticleBody(contentRef));
      mockGetSelectionRange.mockReturnValue(selectWholeParagraph(contentRef));
      openNewToolbar();

      fireEvent.click(screen.getByRole('button', { name: buttonName }));

      expect(mockGetSelectionRange).toHaveBeenCalled();
      expect(mockAddHighlight).toHaveBeenCalledWith(
        expect.objectContaining({
          params: expect.objectContaining({ text: '첫 번째 문단입니다.' }),
          trigger,
        }),
      );
    },
  );

  it('저장된 선택이 없으면 요청을 보내지 않고 안내만 한다', () => {
    const contentRef = createRef<HTMLDivElement>();
    render(renderArticleBody(contentRef));
    mockGetSelectionRange.mockReturnValue(null);
    openNewToolbar();

    fireEvent.click(screen.getByRole('button', { name: '하이라이트' }));

    expect(mockAddHighlight).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledTimes(1);
  });
});
