import { isWebView, sendMessageToRN } from '@bombom/shared/ui-web';

export const saveCanvasImage = (
  canvas: HTMLCanvasElement,
  fileName: string,
  imageKind?: 'coupon' | 'certificate',
) => {
  const imageFileBase64 = canvas.toDataURL('image/png');
  if (isWebView()) {
    sendMessageToRN({
      type: 'SAVE_IMAGE',
      payload: { imageFileBase64, fileName, imageKind },
    });
    return;
  }

  const link = document.createElement('a');
  link.download = fileName;
  link.href = imageFileBase64;
  link.click();
};
