import { useCallback } from 'react';
import { useSaveElementAsImage } from '@/hooks/useSaveElementAsImage';

export const useCertificateDownload = (nickname?: string) => {
  const { elementRef: certificateRef, saveAsImage } = useSaveElementAsImage();

  const download = useCallback(async () => {
    if (!nickname) return;

    await saveAsImage(`${nickname}_수료증.png`);
  }, [nickname, saveAsImage]);

  return { certificateRef, download };
};
