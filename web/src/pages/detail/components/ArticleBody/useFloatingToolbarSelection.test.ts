import { isAndroid, isIOS, isWebView } from '@bombom/shared/ui-web';
import { act, renderHook } from '@testing-library/react';
import { useFloatingToolbarSelection } from './useFloatingToolbarSelection';

jest.mock('@bombom/shared/ui-web', () => ({
  useDevice: () => 'mobile',
  isIOS: jest.fn(),
  isAndroid: jest.fn(),
  isWebView: jest.fn(),
}));

const SENTENCE = '아이폰에서 손잡이로 늘린 선택도 그대로 칠해져야 한다.';
const FIRST_WORD = '아이폰에서';

const nextFrame = () =>
  act(
    () =>
      new Promise<void>((resolve) => requestAnimationFrame(() => resolve())),
  );

const select = (node: Text, start: number, end: number) => {
  window.getSelection()?.setBaseAndExtent(node, start, node, end);
  document.dispatchEvent(new Event('selectionchange'));
};

const setupContent = () => {
  const contentEl = document.createElement('div');
  const paragraph = document.createElement('p');
  paragraph.textContent = SENTENCE;
  contentEl.appendChild(paragraph);
  document.body.appendChild(contentEl);

  return { contentEl, text: paragraph.firstChild as Text };
};

const renderSelectionHook = (contentEl: HTMLDivElement) => {
  const onShow = jest.fn();
  const onHide = jest.fn();
  const { result } = renderHook(() =>
    useFloatingToolbarSelection({
      contentRef: { current: contentEl },
      onShow,
      onHide,
    }),
  );

  return { result, onShow, onHide };
};

describe('useFloatingToolbarSelection (iOS)', () => {
  const originalGetBoundingClientRect = Range.prototype.getBoundingClientRect;

  beforeAll(() => {
    // jsdom의 Range에는 getBoundingClientRect가 없다.
    Range.prototype.getBoundingClientRect = () => new DOMRect(0, 0, 100, 20);
  });

  afterAll(() => {
    Range.prototype.getBoundingClientRect = originalGetBoundingClientRect;
  });

  beforeEach(() => {
    jest.mocked(isIOS).mockReturnValue(true);
    jest.mocked(isAndroid).mockReturnValue(false);
    jest.mocked(isWebView).mockReturnValue(true);
  });

  afterEach(() => {
    window.getSelection()?.removeAllRanges();
    document.body.innerHTML = '';
  });

  it('단어를 고른 뒤 손잡이로 늘리면 늘어난 선택을 저장하고 툴바를 다시 띄운다', async () => {
    const { contentEl, text } = setupContent();
    const { result, onShow } = renderSelectionHook(contentEl);

    select(text, 0, FIRST_WORD.length);
    contentEl.dispatchEvent(new Event('pointerup'));
    await nextFrame();
    expect(result.current.getSelectionRange()?.toString()).toBe(FIRST_WORD);

    onShow.mockClear();
    select(text, 0, SENTENCE.length);
    await nextFrame();

    expect(onShow).toHaveBeenCalledWith(
      expect.objectContaining({ mode: 'new' }),
    );
    // 화면 선택을 지워도 저장한 범위가 늘어난 선택이어야 한다.
    window.getSelection()?.removeAllRanges();
    expect(result.current.getSelectionRange()?.toString()).toBe(SENTENCE);
  });

  it('툴바 버튼을 탭해 선택이 접혀도 마지막으로 늘린 선택을 유지한다', async () => {
    const { contentEl, text } = setupContent();
    const { result, onHide } = renderSelectionHook(contentEl);

    select(text, 0, FIRST_WORD.length);
    await nextFrame();
    select(text, 0, SENTENCE.length);
    await nextFrame();

    // 버튼 탭으로 선택이 한 점으로 접힌다.
    window.getSelection()?.collapse(text, 0);
    document.dispatchEvent(new Event('selectionchange'));
    await nextFrame();

    expect(onHide).not.toHaveBeenCalled();
    expect(result.current.getSelectionRange()?.toString()).toBe(SENTENCE);
  });

  it('본문에 고른 선택이 없으면 범위를 돌려주지 않는다', async () => {
    const { contentEl } = setupContent();
    const outside = document.createElement('p');
    outside.textContent = '본문 밖 글';
    document.body.appendChild(outside);
    const { result, onShow } = renderSelectionHook(contentEl);

    select(outside.firstChild as Text, 0, 2);
    await nextFrame();

    expect(onShow).not.toHaveBeenCalled();
    expect(result.current.getSelectionRange()).toBeNull();
  });
});

describe('useFloatingToolbarSelection (데스크톱)', () => {
  beforeEach(() => {
    jest.mocked(isIOS).mockReturnValue(false);
    jest.mocked(isAndroid).mockReturnValue(false);
    jest.mocked(isWebView).mockReturnValue(false);
  });

  afterEach(() => {
    window.getSelection()?.removeAllRanges();
    document.body.innerHTML = '';
  });

  it('선택이 바뀌는 것만으로는 툴바를 띄우지 않는다', async () => {
    const { contentEl, text } = setupContent();
    const { onShow } = renderSelectionHook(contentEl);

    select(text, 0, SENTENCE.length);
    await nextFrame();

    expect(onShow).not.toHaveBeenCalled();
  });
});
