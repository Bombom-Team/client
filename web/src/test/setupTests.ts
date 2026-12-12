import { initI18n } from '@/libs/i18n/initI18n';

// jsdom은 matchMedia를 구현하지 않아 useMediaQuery를 쓰는 컴포넌트가 렌더되지 않는다.
// setupFilesAfterEnv는 node 환경 테스트에도 적용되므로 window가 없는 경우를 걸러낸다.
if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = (query: string): MediaQueryList =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

// 번역 문구를 쓰는 컴포넌트가 키 대신 한국어 문구로 렌더되도록 앱과 같은 방식으로 초기화한다.
// initI18n은 document를 쓰므로 node 환경 테스트에서는 건너뛴다.
if (typeof window !== 'undefined') initI18n();
