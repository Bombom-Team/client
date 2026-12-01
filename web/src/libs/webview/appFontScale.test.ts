import { REDUCED_FONT_SCALE_VARIABLE } from '@bombom/shared/theme';
import {
  APP_FONT_SCALE_VARIABLE,
  WEBVIEW_TEXT_ZOOM_VARIABLE,
  getAppFontScale,
  getReducedFontScale,
  initAppFontScale,
} from './appFontScale';

const waitForMutation = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('getAppFontScale', () => {
  it('OS 글자 배율이 상한보다 작으면 그대로 쓴다', () => {
    expect(getAppFontScale({ injectedFontSize: '130%', textZoom: 1 })).toBe(
      1.3,
    );
  });

  it('OS 글자 배율이 상한보다 크면 2배로 묶는다', () => {
    expect(getAppFontScale({ injectedFontSize: '357.1%', textZoom: 1 })).toBe(
      2,
    );
  });

  it('Android WebView 글자 확대가 있으면 그만큼 나눈다', () => {
    expect(getAppFontScale({ injectedFontSize: '130%', textZoom: 1.3 })).toBe(
      1,
    );
    expect(getAppFontScale({ injectedFontSize: '200%', textZoom: 2 })).toBe(1);
  });

  it('글자 확대 값이 0 이하이면 확대가 없는 것으로 본다', () => {
    expect(getAppFontScale({ injectedFontSize: '130%', textZoom: 0 })).toBe(
      1.3,
    );
  });

  it('font-size를 배율로 읽을 수 없으면 null을 반환한다', () => {
    expect(getAppFontScale({ injectedFontSize: '', textZoom: 1 })).toBeNull();
    expect(
      getAppFontScale({ injectedFontSize: 'large', textZoom: 1 }),
    ).toBeNull();
  });
});

describe('getReducedFontScale', () => {
  it('OS 글자 배율이 1.5배 이하이면 1을 반환한다', () => {
    expect(getReducedFontScale('130%')).toBe(1);
    expect(getReducedFontScale('150%')).toBe(1);
  });

  it('OS 글자 배율이 1.5배보다 크면 글자가 1.5배가 되는 값을 반환한다', () => {
    expect(getReducedFontScale('200%')).toBe(0.75);
    expect(getReducedFontScale('357.1%')).toBe(0.75);
  });

  it('font-size를 배율로 읽을 수 없으면 1을 반환한다', () => {
    expect(getReducedFontScale('')).toBe(1);
  });
});

describe('initAppFontScale', () => {
  const root = document.documentElement;
  let cleanup: (() => void) | undefined;

  afterEach(() => {
    cleanup?.();
    cleanup = undefined;
    root.style.fontSize = '';
    root.style.removeProperty(REDUCED_FONT_SCALE_VARIABLE);
    root.style.removeProperty(WEBVIEW_TEXT_ZOOM_VARIABLE);
    root.style.removeProperty(APP_FONT_SCALE_VARIABLE);
    jest.restoreAllMocks();
  });

  it('시작 전에 앱이 넣은 글자 배율도 바로 상한을 적용한다', () => {
    root.style.fontSize = '357.1%';

    cleanup = initAppFontScale();

    expect(root.style.fontSize).toBe('200%');
    expect(root.style.getPropertyValue(REDUCED_FONT_SCALE_VARIABLE)).toBe(
      '0.75',
    );
  });

  it('앱이 글자 배율을 넣으면 상한을 적용한 값으로 바꾼다', async () => {
    cleanup = initAppFontScale();

    root.style.fontSize = '264.3%';
    await waitForMutation();

    expect(root.style.fontSize).toBe('200%');
  });

  it('Android WebView 글자 확대가 있으면 나눈 값을 한 번만 적용한다', async () => {
    jest
      .spyOn(window, 'getComputedStyle')
      .mockReturnValue({ fontSize: '130px' } as CSSStyleDeclaration);
    cleanup = initAppFontScale();

    root.style.fontSize = '130%';
    await waitForMutation();
    await waitForMutation();

    expect(root.style.fontSize).toBe('100%');
    expect(root.style.getPropertyValue(WEBVIEW_TEXT_ZOOM_VARIABLE)).toBe('1.3');
    expect(root.style.getPropertyValue(APP_FONT_SCALE_VARIABLE)).toBe('1.3');
  });

  it('앱이 글자 배율을 다시 넣으면 다시 계산한다', async () => {
    cleanup = initAppFontScale();

    root.style.fontSize = '264.3%';
    await waitForMutation();
    root.style.fontSize = '120%';
    await waitForMutation();

    expect(root.style.fontSize).toBe('120%');
  });

  it('상한을 적용한 값과 같은 배율이 다시 들어와도 그대로 둔다', async () => {
    cleanup = initAppFontScale();

    root.style.fontSize = '357.1%';
    await waitForMutation();
    root.style.fontSize = '200%';
    await waitForMutation();

    expect(root.style.fontSize).toBe('200%');
    expect(root.style.getPropertyValue(APP_FONT_SCALE_VARIABLE)).toBe('2');
  });

  it('<html>의 다른 style이 바뀌어도 적용한 값을 다시 나누지 않는다', async () => {
    jest
      .spyOn(window, 'getComputedStyle')
      .mockReturnValue({ fontSize: '130px' } as CSSStyleDeclaration);
    cleanup = initAppFontScale();

    root.style.fontSize = '130%';
    await waitForMutation();
    root.style.color = 'red';
    await waitForMutation();

    expect(root.style.fontSize).toBe('100%');
    expect(root.style.getPropertyValue(APP_FONT_SCALE_VARIABLE)).toBe('1.3');
    root.style.color = '';
  });

  it('적용한 값과 같은 배율이 들어와도 글자 확대가 달라졌으면 다시 계산한다', async () => {
    const getComputedStyleSpy = jest
      .spyOn(window, 'getComputedStyle')
      .mockReturnValue({ fontSize: '130px' } as CSSStyleDeclaration);
    cleanup = initAppFontScale();

    root.style.fontSize = '130%';
    await waitForMutation();
    getComputedStyleSpy.mockReturnValue({
      fontSize: '100px',
    } as CSSStyleDeclaration);
    root.style.fontSize = '';
    root.style.fontSize = '100%';
    await waitForMutation();

    expect(root.style.fontSize).toBe('100%');
    expect(root.style.getPropertyValue(WEBVIEW_TEXT_ZOOM_VARIABLE)).toBe('1');
    expect(root.style.getPropertyValue(APP_FONT_SCALE_VARIABLE)).toBe('1');
  });

  it('앱이 글자 배율을 넣지 않으면 아무것도 바꾸지 않는다', async () => {
    cleanup = initAppFontScale();

    root.style.color = 'red';
    await waitForMutation();

    expect(root.style.fontSize).toBe('');
    root.style.color = '';
  });
});
