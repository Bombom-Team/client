import { REDUCED_FONT_SCALE_VARIABLE } from '@bombom/shared/theme';

// 앱 WebView는 OS 글자 배율을 <html> 인라인 font-size(예: '130%')로 넣는다.
const APP_FONT_SCALE_MAX = 2;
// 하단 탭 라벨과 본문보다 큰 글자(theme의 t7 이상)는 더 낮은 상한으로 묶는다.
const REDUCED_FONT_SCALE_MAX = 1.5;
// 상한을 적용한 글자 배율이다. Android WebView 글자 확대는 글자에만 곱해지고 rem 길이에는 곱해지지 않으므로,
// 글자를 따라 커져야 하는 길이는 rem 대신 이 값을 곱해 쓴다.
export const APP_FONT_SCALE_VARIABLE = '--app-font-scale';
// Android WebView 글자 확대 배율이다. 수료증처럼 크기가 고정된 그림 위의 글자가 확대를 되돌릴 때 쓴다.
export const WEBVIEW_TEXT_ZOOM_VARIABLE = '--webview-text-zoom';

// 앱이 넣은 글자 배율만큼 커지는 길이. 브라우저에서는 px 값 그대로다.
export const scaleByAppFontScale = (px: number) =>
  `calc(${px}px * var(${APP_FONT_SCALE_VARIABLE}, 1))`;

// rem으로 쓴 길이를 글자와 같은 비율로 키운다. Android WebView 글자 확대는 rem 길이에 적용되지 않아 직접 곱한다.
// 앱에서는 scaleByAppFontScale과 결과가 같다. 원래 값이 rem이면 이쪽을, px이면 scaleByAppFontScale을 쓴다.
export const scaleRemLikeText = (rem: number) =>
  `calc(${rem}rem * var(${WEBVIEW_TEXT_ZOOM_VARIABLE}, 1))`;

// 글자 옆 아이콘의 크기. 앱에서 글자가 커지면 같은 비율로 커진다.
export const textIconSize = (px: number) => `
  width: ${scaleByAppFontScale(px)};
  height: ${scaleByAppFontScale(px)};

  flex-shrink: 0;
`;

// 낮은 상한까지만 커져야 하는 글자 크기에 쓴다.
export const scaleByReducedFontScale = (size: string) =>
  `calc(${size} * var(${REDUCED_FONT_SCALE_VARIABLE}, 1))`;

const TEXT_ZOOM_PROBE_FONT_SIZE = 100;

const parseOsFontScale = (injectedFontSize: string) => {
  const osFontScale = Number.parseFloat(injectedFontSize) / 100;
  if (!Number.isFinite(osFontScale) || osFontScale <= 0) return null;

  return osFontScale;
};

interface GetAppFontScaleParams {
  injectedFontSize: string;
  textZoom: number;
}

// Android WebView는 textZoom을 지정하지 않으면 OS 글자 배율을 한 번 더 곱하므로 그만큼 나눈다.
export const getAppFontScale = ({
  injectedFontSize,
  textZoom,
}: GetAppFontScaleParams) => {
  const osFontScale = parseOsFontScale(injectedFontSize);
  if (osFontScale === null) return null;

  const safeTextZoom = textZoom > 0 ? textZoom : 1;

  return Math.min(osFontScale, APP_FONT_SCALE_MAX) / safeTextZoom;
};

// 루트 글자 배율에 곱해 낮은 상한까지만 키우는 값이다.
export const getReducedFontScale = (injectedFontSize: string) => {
  const osFontScale = parseOsFontScale(injectedFontSize);
  if (osFontScale === null) return 1;

  return (
    Math.min(osFontScale, REDUCED_FONT_SCALE_MAX) /
    Math.min(osFontScale, APP_FONT_SCALE_MAX)
  );
};

const getTextZoom = () => {
  const probe = document.createElement('span');
  probe.style.position = 'absolute';
  probe.style.visibility = 'hidden';
  probe.style.fontSize = `${TEXT_ZOOM_PROBE_FONT_SIZE}px`;
  document.documentElement.appendChild(probe);

  const computedFontSize = Number.parseFloat(getComputedStyle(probe).fontSize);
  probe.remove();

  if (!Number.isFinite(computedFontSize) || computedFontSize <= 0) return 1;

  return computedFontSize / TEXT_ZOOM_PROBE_FONT_SIZE;
};

const formatPercentage = (scale: number) =>
  `${Math.round(scale * 10000) / 100}%`;

export const initAppFontScale = () => {
  const root = document.documentElement;
  let appliedFontSize = '';
  let appliedTextZoom = 1;

  const applyAppFontScale = () => {
    const injectedFontSize = root.style.fontSize;
    if (!injectedFontSize) return;

    const textZoom = getTextZoom();
    // <html>의 다른 style이 바뀌어 불린 경우다. 직전에 쓴 값을 앱이 넣은 값으로 보고 다시 나누지 않는다.
    // 값은 같아도 글자 확대가 달라졌으면 앱이 새 배율을 넣은 것이므로 다시 계산한다.
    const isOwnValue =
      injectedFontSize === appliedFontSize && textZoom === appliedTextZoom;
    if (isOwnValue) return;

    const scale = getAppFontScale({ injectedFontSize, textZoom });
    if (scale === null) return;

    root.style.fontSize = formatPercentage(scale);
    root.style.setProperty(
      REDUCED_FONT_SCALE_VARIABLE,
      String(getReducedFontScale(injectedFontSize)),
    );
    root.style.setProperty(WEBVIEW_TEXT_ZOOM_VARIABLE, String(textZoom));
    root.style.setProperty(
      APP_FONT_SCALE_VARIABLE,
      String(getAppFontScale({ injectedFontSize, textZoom: 1 })),
    );
    appliedFontSize = root.style.fontSize;
    appliedTextZoom = textZoom;
    // 방금 쓴 값은 앱이 넣은 값이 아니므로 변경 기록에서 지운다.
    observer.takeRecords();
  };

  const observer = new MutationObserver(applyAppFontScale);
  observer.observe(root, { attributes: true, attributeFilter: ['style'] });
  applyAppFontScale();

  return () => observer.disconnect();
};
