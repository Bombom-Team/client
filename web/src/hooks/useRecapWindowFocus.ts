import { useEffect } from 'react';

export const useRecapWindowFocus = (refetch?: () => Promise<unknown>) => {
  useEffect(() => {
    if (!refetch) return;

    // 탭 전환은 React Query가 처리하므로, 창만 바뀐 경우에만 다시 조회한다.
    let blurredWhileVisible = false;
    const onBlur = () => {
      blurredWhileVisible = document.visibilityState === 'visible';
    };
    const onVisibilityChange = () => {
      blurredWhileVisible = false;
    };
    const onFocus = () => {
      if (!blurredWhileVisible) return;
      blurredWhileVisible = false;
      void refetch();
    };

    window.addEventListener('blur', onBlur);
    window.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('focus', onFocus);
    return () => {
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('focus', onFocus);
    };
  }, [refetch]);
};
