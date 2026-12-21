import { useCallback, useMemo } from 'react';
import { useLocalStorageState } from '@/hooks/useLocalStorageState';
import { useSessionStorageState } from '@/hooks/useSessionStorageState';

const ANNOUNCEBAR_VISIBLE_KEY = 'announcebar-visible';
const ANNOUNCEBAR_CLOSED_KEY = 'announcebar-closed';

export function useAnnounceBar(noticeId?: number) {
  const enabled = noticeId !== undefined;

  const [isVisible, setIsVisible] = useLocalStorageState<boolean>(
    enabled ? `${ANNOUNCEBAR_VISIBLE_KEY}:${noticeId}` : '',
    true,
  );

  // 이번 방문(탭) 동안만 닫은 상태. 공지마다 키가 달라 새 대표 공지는 다시 보인다
  const [isClosed, setIsClosed] = useSessionStorageState<boolean>(
    enabled ? `${ANNOUNCEBAR_CLOSED_KEY}:${noticeId}` : '',
    false,
  );

  const hide = useCallback(() => {
    if (!enabled) return;
    setIsVisible(false);
  }, [enabled, setIsVisible]);

  const close = useCallback(() => {
    if (!enabled) return;
    setIsClosed(true);
  }, [enabled, setIsClosed]);

  return useMemo(
    () => ({
      isVisible: enabled ? isVisible && !isClosed : true,
      hide,
      close,
    }),
    [enabled, isVisible, isClosed, hide, close],
  );
}
