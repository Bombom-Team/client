import { scaleByReducedFontScale } from '@/libs/webview/appFontScale';

// 큰 글자 상한은 rem에만 적용한다. 화면 폭까지 줄이면 배율을 높일 때 제목이 작아질 수 있다.
export const recapFontSize = (
  minRem: number,
  baseRem: number,
  width: string,
  maxRem: number,
) => {
  const scaled = (rem: number) => scaleByReducedFontScale(`${rem}rem`);
  return `clamp(${scaled(minRem)}, ${scaled(baseRem)} + ${width}, ${scaled(maxRem)})`;
};
