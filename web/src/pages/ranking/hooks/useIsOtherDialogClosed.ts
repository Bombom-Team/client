import { useEffect, useState } from 'react';

// 화면에 들어오자마자 뜨는 안내는 각자 조회를 마친 뒤에 열린다. 뒤늦게 열려 겹치지 않도록 잠깐 지켜본다.
const SETTLE_MS = 500;

const hasOpenDialog = () =>
  document.querySelector('[role="dialog"][aria-modal="true"]') !== null;

/**
 * 앱 설치 안내나 챌린지 시작 안내처럼 화면에 들어오자마자 뜨는 다른 모달이 없는지 알려 준다.
 * 한 번뿐인 지난주 결과가 그 뒤에 가려진 채 지나가지 않게 한다.
 */
export const useIsOtherDialogClosed = () => {
  const [isClosed, setIsClosed] = useState(false);

  useEffect(() => {
    if (isClosed) return;

    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const update = () => {
      if (hasOpenDialog()) {
        clearTimeout(timeoutId);
        timeoutId = undefined;
        return;
      }
      timeoutId ??= setTimeout(() => setIsClosed(true), SETTLE_MS);
    };
    const observer = new MutationObserver(update);
    observer.observe(document.body, { childList: true, subtree: true });
    update();

    return () => {
      clearTimeout(timeoutId);
      observer.disconnect();
    };
  }, [isClosed]);

  return isClosed;
};
