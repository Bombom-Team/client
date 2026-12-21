import { useCallback, useMemo, useRef, useState } from 'react';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { FloatingToolbarMode } from '../components/FloatingToolbar/FloatingToolbar.types';
import type { Position } from '@/types/position';

const DEFAULT_POSITION: Position = { x: 0, y: 0 };
const DEFAULT_MODE: FloatingToolbarMode = 'none';

export const useFloatingToolbarState = () => {
  const [position, setPosition] = useState<Position>(DEFAULT_POSITION);
  const [mode, setMode] = useState<FloatingToolbarMode>(DEFAULT_MODE);
  const modeRef = useRef<FloatingToolbarMode>(DEFAULT_MODE);
  const opened = useMemo(() => mode !== 'none', [mode]);

  const showToolbar = useCallback(
    ({ position, mode }: { position: Position; mode: FloatingToolbarMode }) => {
      // iOS는 선택 범위를 늘리는 동안 계속 호출하므로 새 선택은 도구가 처음 열릴 때만 센다.
      if (mode === 'existing') trackPostHogEvent('highlight_selected', {});
      else if (modeRef.current !== mode)
        trackPostHogEvent('article_text_selected', {});
      modeRef.current = mode;
      setPosition(position);
      setMode(mode);
    },
    [],
  );

  const hideToolbar = useCallback(() => {
    modeRef.current = DEFAULT_MODE;
    setPosition(DEFAULT_POSITION);
    setMode(DEFAULT_MODE);
  }, []);

  return { opened, position, mode, showToolbar, hideToolbar };
};
