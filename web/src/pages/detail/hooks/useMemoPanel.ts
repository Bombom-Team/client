import { useCallback, useState } from 'react';
import { trackPostHogEvent } from '@/libs/posthog/posthog';

export const useMemoPanel = () => {
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  const openPanel = useCallback(
    (trigger: 'create' | 'select' | 'button') => {
      if (!isPanelOpen) trackPostHogEvent('memo_panel_opened', { trigger });
      setIsPanelOpen(true);
    },
    [isPanelOpen],
  );

  const closePanel = useCallback(
    (trigger: 'close' | 'button') => {
      if (isPanelOpen) trackPostHogEvent('memo_panel_closed', { trigger });
      setIsPanelOpen(false);
    },
    [isPanelOpen],
  );

  const togglePanel = useCallback(() => {
    if (isPanelOpen) closePanel('button');
    else openPanel('button');
  }, [closePanel, isPanelOpen, openPanel]);

  return { isPanelOpen, openPanel, closePanel, togglePanel };
};
