const fontFamily =
  '"Nanum Gothic", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"';

// 앱 WebView에서 OS 글자 배율이 낮은 상한을 넘으면 웹이 이 변수에 줄일 비율을 넣는다.
// 값이 없는 환경에서는 1이라 크기가 그대로다.
export const REDUCED_FONT_SCALE_VARIABLE = '--reduced-font-scale';

// 본문(t6)보다 큰 글자는 화면을 너무 많이 차지하지 않게 더 낮은 상한으로 커진다. 본문보다 작아지지는 않는다.
const createLargeFont = (weight: number, size: number, lineHeight: number) => {
  const reducedFontScale = `var(${REDUCED_FONT_SCALE_VARIABLE}, 1)`;

  return `${weight} max(1rem, calc(${size}rem * ${reducedFontScale}))/max(1.375rem, calc(${lineHeight}rem * ${reducedFontScale})) ${fontFamily}`;
};

const fonts = {
  t1Regular: `400 0.625rem/0.875rem ${fontFamily}`, // 10px / 14px
  t1SemiBold: `600 0.625rem/0.875rem ${fontFamily}`, // 10px / 14px
  t1Bold: `700 0.625rem/0.875rem ${fontFamily}`, // 10px / 14px
  t2Regular: `400 0.6875rem/0.9375rem ${fontFamily}`, // 11px / 15px
  t2SemiBold: `600 0.6875rem/0.9375rem ${fontFamily}`, // 11px / 15px
  t2Bold: `700 0.6875rem/0.9375rem ${fontFamily}`, // 11px / 15px
  t3Regular: `400 0.75rem/1rem ${fontFamily}`, // 12px / 16px
  t3SemiBold: `600 0.75rem/1rem ${fontFamily}`, // 12px / 16px
  t3Bold: `700 0.75rem/1rem ${fontFamily}`, // 12px / 16px
  t4Regular: `400 0.8125rem/1.125rem ${fontFamily}`, // 13px / 18px
  t4SemiBold: `600 0.8125rem/1.125rem ${fontFamily}`, // 13px / 18px
  t4Bold: `700 0.8125rem/1.125rem ${fontFamily}`, // 13px / 18px
  t5Regular: `400 0.875rem/1.1875rem ${fontFamily}`, // 14px / 19px
  t5SemiBold: `600 0.875rem/1.1875rem ${fontFamily}`, // 14px / 19px
  t5Bold: `700 0.875rem/1.1875rem ${fontFamily}`, // 14px / 19px
  t6Regular: `400 1rem/1.375rem ${fontFamily}`, // 16px / 22px
  t6SemiBold: `600 1rem/1.375rem ${fontFamily}`, // 16px / 22px
  t6Bold: `700 1rem/1.375rem ${fontFamily}`, // 16px / 22px
  t7Regular: createLargeFont(400, 1.125, 1.5), // 18px / 24px
  t7SemiBold: createLargeFont(600, 1.125, 1.5), // 18px / 24px
  t7Bold: createLargeFont(700, 1.125, 1.5), // 18px / 24px
  t8Regular: createLargeFont(400, 1.25, 1.6875), // 20px / 27px
  t8SemiBold: createLargeFont(600, 1.25, 1.6875), // 20px / 27px
  t8Bold: createLargeFont(700, 1.25, 1.6875), // 20px / 27px
  t9Regular: createLargeFont(400, 1.375, 1.875), // 22px / 30px
  t9SemiBold: createLargeFont(600, 1.375, 1.875), // 22px / 30px
  t9Bold: createLargeFont(700, 1.375, 1.875), // 22px / 30px
  t10Regular: createLargeFont(400, 1.5, 2), // 24px / 32px
  t10SemiBold: createLargeFont(600, 1.5, 2), // 24px / 32px
  t10Bold: createLargeFont(700, 1.5, 2), // 24px / 32px
  t11Regular: createLargeFont(400, 1.75, 2.375), // 28px / 38px
  t11SemiBold: createLargeFont(600, 1.75, 2.375), // 28px / 38px
  t11Bold: createLargeFont(700, 1.75, 2.375), // 28px / 38px
  t12Regular: createLargeFont(400, 1.875, 2.5), // 30px / 40px
  t12SemiBold: createLargeFont(600, 1.875, 2.5), // 30px / 40px
  t12Bold: createLargeFont(700, 1.875, 2.5), // 30px / 40px
  t13Regular: createLargeFont(400, 2.125, 2.875), // 34px / 46px
  t13SemiBold: createLargeFont(600, 2.125, 2.875), // 34px / 46px
  t13Bold: createLargeFont(700, 2.125, 2.875), // 34px / 46px
  t14Regular: createLargeFont(400, 2.5, 3.375), // 40px / 54px
  t14SemiBold: createLargeFont(600, 2.5, 3.375), // 40px / 54px
  t14Bold: createLargeFont(700, 2.5, 3.375), // 40px / 54px
  t15Regular: createLargeFont(400, 3, 4), // 48px / 64px
  t15SemiBold: createLargeFont(600, 3, 4), // 48px / 64px
  t15Bold: createLargeFont(700, 3, 4), // 48px / 64px
  t16Regular: createLargeFont(400, 3.5, 4.75), // 56px / 76px
  t16SemiBold: createLargeFont(600, 3.5, 4.75), // 56px / 76px
  t16Bold: createLargeFont(700, 3.5, 4.75), // 56px / 76px
};

const colors = {
  primaryBomBom: '#FE5E04',
  primaryDark: '#E35400',
  primaryLight: '#FFD6C2',
  primaryInfo: '#ffebe0',
  primaryGradientEnd: '#FF8A3D',
  primaryMaeilMail: '#17C881',
  textPrimary: '#181818',
  textSecondary: '#5C5C5C',
  textTertiary: '#747474',
  icons: '#7C7B7B',
  stroke: '#D7D7D7',
  dividers: '#EDEDED',
  disabledText: '#8A8A8A',
  disabledBackground: '#EFEFEF',
  white: '#FFFFFF',
  black: '#000000',
  red: '#f00000',
  navy: '#111827',
  error: '#FF4D4F',
  info: '#0D6EFD',
  success: '#198754',
  backgroundHover: '#F9F9F9',
  recapFooter: '#FAF7EE',
  // 카테고리 비율처럼 항목을 색으로 나누는 차트용. 첫 색은 primaryBomBom을 쓴다.
  chartBlue: '#2878F0',
  chartPurple: '#7C2CF4',
  chartGreen: '#36A65C',
  chartYellow: '#FFA400',
  chartPink: '#E94F8A',
  chartTeal: '#00A6A6',
  chartBrown: '#8A6D3B',
  // 공지 카테고리처럼 분류를 글자색으로만 구분할 때 쓰는 톤 다운 색
  categoryBlue: '#4F6D9A',
  categoryOrange: '#C0612B',
  categoryRed: '#B9473F',
  // 리그의 승급·강등 구역. 글자와 선은 진한 색, 칸은 옅은 색을 쓴다.
  leaguePromotion: '#2F9E52',
  leaguePromotionLight: '#7ED67A',
  leagueDemotion: '#D2502E',
  leagueDemotionLight: '#FFB3A0',
  // 독서왕 시상대의 닉네임과 읽은 수. 책 더미와 어울리는 짙은 갈색
  podiumText: '#4B3626',
};

const heights = {
  headerPC: '72px',
  headerMobile: '56px',
  bottomNav: '64px',
};

const safeArea = {
  top: 'var(--safe-area-inset-top)',
  bottom: 'var(--safe-area-inset-bottom)',
};

const zIndex = {
  behind: -1, // 뒤쪽 배경 요소
  base: 0, // 기본 레벨
  content: 1, // 일반 콘텐츠 요소
  elevated: 10, // 드롭다운, 툴팁, 폼 요소
  panel: 50, // 패널, 사이드바
  header: 100, // 헤더, 네비게이션
  floating: 800, // 플로팅 요소
  overlay: 1000, // 모달, 오버레이, 플로팅 버튼
  toast: 9000, // 토스트, 알림 (최상위)
};

export const theme = {
  fonts,
  colors,
  heights,
  safeArea,
  zIndex,
};

export type AppTheme = typeof theme;
