import { useEffect } from 'react';
import {
  LITERACY_VISITOR_ID_PARAM,
  visitorIdStorage,
} from '@/constants/literacyQuiz';
import { isInAppBrowser } from '@/utils/inAppBrowser';
import { isVisitorId } from '@/utils/literacyVisitorId';

// 인앱브라우저에서 주소에 실어 보낸 visitorId(lqv)를 이 브라우저에 저장하고 주소에서는 지운다.
export const useRestoreLiteracyVisitorId = () => {
  useEffect(() => {
    const url = new URL(window.location.href);
    const visitorIdParam = url.searchParams.get(LITERACY_VISITOR_ID_PARAM);
    if (visitorIdParam === null) return;

    // 이 브라우저에서 이미 쓰던 visitorId가 있으면 덮어쓰지 않는다.
    if (isVisitorId(visitorIdParam) && !visitorIdStorage.get()) {
      visitorIdStorage.set(visitorIdParam);
    }

    // 인앱브라우저의 '외부 브라우저로 열기'는 지금 주소를 그대로 넘기므로, 그 전에는 지우지 않는다.
    if (isInAppBrowser()) return;

    url.searchParams.delete(LITERACY_VISITOR_ID_PARAM);
    window.history.replaceState(
      window.history.state,
      '',
      `${url.pathname}${url.search}${url.hash}`,
    );
  }, []);
};
