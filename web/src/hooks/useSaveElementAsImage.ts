import { isWebView, sendMessageToRN, toast } from '@bombom/shared/ui-web';
import { useCallback, useRef } from 'react';
import { captureImageSaveError } from '@/libs/sentry/sentryUtils';

export const useSaveElementAsImage = () => {
  const elementRef = useRef<HTMLDivElement>(null);
  const isSavingRef = useRef(false);

  const saveAsImage = useCallback(async (fileName: string) => {
    // 저장 중에 다시 눌러도 한 번만 저장한다.
    if (isSavingRef.current) return;
    isSavingRef.current = true;

    try {
      const { captureElement } = await import('@/utils/captureElement.ts');
      // 파일을 받는 동안 화면이 닫혔으면 저장하지 않는다.
      if (!elementRef.current) return;

      const canvas = await captureElement(elementRef.current);
      const imageFileBase64 = canvas.toDataURL('image/png');

      if (isWebView()) {
        sendMessageToRN({
          type: 'SAVE_IMAGE',
          payload: { imageFileBase64, fileName },
        });
      } else {
        const link = document.createElement('a');
        link.download = fileName;
        link.href = imageFileBase64;
        link.click();
      }
    } catch (error) {
      captureImageSaveError({ error });
      toast.error('이미지를 저장하지 못했어요.');
    } finally {
      isSavingRef.current = false;
    }
  }, []);

  return { elementRef, saveAsImage };
};
