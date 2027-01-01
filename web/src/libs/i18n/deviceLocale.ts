import {
  DEVICE_LANGUAGES_KEY,
  type WindowWithDeviceLanguages,
} from '@bombom/shared/webview';
import { DEFAULT_LOCALE, getPreferredLanguages, resolveLocale } from './locale';
import { isSearchBot } from '@/utils/searchBot';

// 앱 WebView는 앱이 넘긴 기기 언어, 브라우저는 navigator.languages를 쓴다
// 언어별 URL이 없어 검색 봇이 본 언어로 색인되므로, 영어 환경인 검색 봇에는 한국어로 표시한다
export const getDeviceLanguages = () => {
  if (isSearchBot()) return [DEFAULT_LOCALE];

  return getPreferredLanguages({
    deviceLanguages: (window as WindowWithDeviceLanguages)[
      DEVICE_LANGUAGES_KEY
    ],
    browserLanguages: navigator.languages,
  });
};

// 비로그인 회원이 보는 언어
export const getDeviceLocale = () =>
  resolveLocale({ preferredLanguages: getDeviceLanguages() });
