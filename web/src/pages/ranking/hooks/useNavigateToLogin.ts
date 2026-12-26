import { isWebView, sendMessageToRN } from '@bombom/shared/ui-web';
import { useNavigate } from '@tanstack/react-router';
import { useCallback } from 'react';

// 로그인한 뒤 보던 랭킹 화면으로 돌아온다. 앱은 자체 로그인 화면을 띄우고 지금 주소를 새로고침한다.
export const useNavigateToLogin = () => {
  const navigate = useNavigate();

  return useCallback(() => {
    if (isWebView()) {
      sendMessageToRN({ type: 'SHOW_LOGIN_SCREEN' });
      return;
    }

    navigate({
      to: '/login',
      search: {
        redirect: `${window.location.pathname}${window.location.search}`,
      },
    });
  }, [navigate]);
};
