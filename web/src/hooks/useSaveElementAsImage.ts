import { isWebView, sendMessageToRN, toast } from '@bombom/shared/ui-web';
import { t } from 'i18next';
import { useCallback, useMemo, useRef } from 'react';
import { captureImageSaveError } from '@/libs/sentry/sentryUtils';
import type { RefObject } from 'react';

const saveElementAsImage = async (
  elementRef: RefObject<HTMLDivElement | null>,
  fileName: string,
  imageKind: 'coupon' | 'certificate',
) => {
  try {
    const { captureElement } = await import('@/utils/captureElement.ts');
    // 파일을 받는 동안 화면이 닫혔으면 저장하지 않는다.
    if (!elementRef.current) return;

    const canvas = await captureElement(elementRef.current);
    const imageFileBase64 = canvas.toDataURL('image/png');

    if (isWebView()) {
      sendMessageToRN({
        type: 'SAVE_IMAGE',
        payload: { imageFileBase64, fileName, imageKind },
      });
    } else {
      const link = document.createElement('a');
      link.download = fileName;
      link.href = imageFileBase64;
      link.click();
    }
  } catch (error) {
    captureImageSaveError({ error });
    toast.error(t('shared.saveImageFailed'));
  }
};

export const useSaveElementAsImage = (imageKind: 'coupon' | 'certificate') => {
  const elementRef = useRef<HTMLDivElement>(null);
  const savingRef = useRef<Promise<void> | null>(null);

  const saveAsImage = useCallback(
    async (fileName: string) => {
      // 저장 중에 다시 부르면 새로 저장하지 않고 진행 중인 저장이 끝나길 기다린다.
      if (savingRef.current) {
        await savingRef.current;
        return;
      }

      const saving = saveElementAsImage(elementRef, fileName, imageKind);
      savingRef.current = saving;

      try {
        await saving;
      } finally {
        savingRef.current = null;
      }
    },
    [imageKind],
  );

  return useMemo(() => ({ elementRef, saveAsImage }), [saveAsImage]);
};
