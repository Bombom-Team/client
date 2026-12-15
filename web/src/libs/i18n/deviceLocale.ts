import {
  DEVICE_LANGUAGES_KEY,
  type WindowWithDeviceLanguages,
} from '@bombom/shared/webview';
import { getPreferredLanguages, resolveLocale } from './locale';

// 앱 WebView는 앱이 넘긴 기기 언어, 브라우저는 navigator.languages를 쓴다
export const getDeviceLanguages = () =>
  getPreferredLanguages({
    deviceLanguages: (window as WindowWithDeviceLanguages)[
      DEVICE_LANGUAGES_KEY
    ],
    browserLanguages: navigator.languages,
  });

// 비로그인 회원이 보는 언어
export const getDeviceLocale = () =>
  resolveLocale({ preferredLanguages: getDeviceLanguages() });
