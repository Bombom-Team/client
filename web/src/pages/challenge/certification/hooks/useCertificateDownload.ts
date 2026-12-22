import { useCallback, useMemo } from 'react';
import { useSaveElementAsImage } from '@/hooks/useSaveElementAsImage';
import { trackPostHogEvent } from '@/libs/posthog/posthog';

export const useCertificateDownload = (nickname?: string) => {
  const { elementRef: certificateRef, saveAsImage } =
    useSaveElementAsImage('certificate');

  const download = useCallback(async () => {
    if (!nickname) return;
    trackPostHogEvent('certificate_download_requested', {});

    await saveAsImage(`${nickname}_수료증.png`);
  }, [nickname, saveAsImage]);

  return useMemo(
    () => ({ certificateRef, download }),
    [certificateRef, download],
  );
};
