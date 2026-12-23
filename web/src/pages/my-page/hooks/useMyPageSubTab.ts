import { useRouterState } from '@tanstack/react-router';
import { MY_PAGE_DEFAULT_TABS, MY_PAGE_WEBVIEW_TABS } from '../constants/tabs';

const MY_PAGE_TABS = [...MY_PAGE_DEFAULT_TABS, ...MY_PAGE_WEBVIEW_TABS];

// 지금 화면이 마이페이지 하위 화면이면 그 탭을, 메뉴 목록이나 다른 화면이면 undefined를 돌려준다
export const useMyPageSubTab = () => {
  return useRouterState({
    select: ({ location }) =>
      MY_PAGE_TABS.find(
        ({ to }) => to === location.pathname.replace(/\/$/, ''),
      ),
  });
};
