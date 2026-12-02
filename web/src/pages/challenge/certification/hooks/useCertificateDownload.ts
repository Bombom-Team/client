import { sendMessageToRN, isWebView, toast } from '@bombom/shared/ui-web';
import { useRef } from 'react';

export const useCertificateDownload = (nickname?: string) => {
  const certificateRef = useRef<HTMLDivElement>(null);

  const download = async () => {
    if (!certificateRef.current || !nickname) return;

    try {
      const { captureElement } = await import('@/utils/captureElement.ts');
      const canvas = await captureElement(certificateRef.current, {
        scale: window.devicePixelRatio || 1,
      });
      const fileName = `${nickname}_수료증.png`;

      if (isWebView()) {
        const imageFileBase64 = canvas.toDataURL('image/png');
        sendMessageToRN({
          type: 'SAVE_IMAGE',
          payload: { imageFileBase64, fileName },
        });
      } else {
        const link = document.createElement('a');
        link.download = fileName;
        link.href = canvas.toDataURL('image/png');
        link.click();
      }
    } catch {
      toast.error('이미지를 저장하지 못했어요. 다시 시도해 주세요.');
    }
  };

  return { certificateRef, download };
};
