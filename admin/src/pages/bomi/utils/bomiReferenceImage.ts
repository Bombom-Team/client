import { BOMI_IMAGE_SIZE } from '../constants/bomiLayers';
import type { BomiItemImage } from '@/apis/bomi/bomi.api';

export const getBomiCompositeImageUrls = (layers: BomiItemImage[]) =>
  layers
    .filter(({ role }) => role === 'BASE')
    .sort((a, b) => a.zIndex - b.zIndex)
    .map(({ imageUrl }) => imageUrl);

// 로컬 어드민은 S3 CORS 허용 대상이 아니라 S3 직접 조회가 실패한다
export const isLocalHostname = (hostname: string) =>
  hostname === 'localhost' || hostname === '127.0.0.1';

export const getBomiReferenceErrorMessage = (hostname: string) => {
  if (isLocalHostname(hostname)) {
    return '이미지를 불러오지 못했어요. 로컬에서는 S3 CORS 설정이 없어 실패하는 게 정상이에요.';
  }
  return '이미지를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.';
};

// <img>로 먼저 받은 CORS 헤더 없는 응답을 캐시에서 다시 쓰지 않도록 no-store로 받는다
const loadBitmap = async (url: string) => {
  const response = await fetch(url, { mode: 'cors', cache: 'no-store' });
  if (!response.ok) throw new Error(`이미지 응답 ${response.status}`);
  return createImageBitmap(await response.blob());
};

export const composeBomiLayersToPng = async (imageUrls: string[]) => {
  const results = await Promise.allSettled(imageUrls.map(loadBitmap));
  const bitmaps = results.flatMap((result) =>
    result.status === 'fulfilled' ? [result.value] : [],
  );
  const canvas = document.createElement('canvas');
  try {
    const failed = results.find(
      (result): result is PromiseRejectedResult => result.status === 'rejected',
    );
    if (failed) throw failed.reason;
    canvas.width = BOMI_IMAGE_SIZE.width;
    canvas.height = BOMI_IMAGE_SIZE.height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('canvas를 쓸 수 없습니다.');
    bitmaps.forEach((bitmap) => {
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    });
  } finally {
    bitmaps.forEach((bitmap) => bitmap.close());
  }

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('PNG를 만들지 못했습니다.'));
    }, 'image/png');
  });
};

export const downloadBlob = (blob: Blob, fileName: string) => {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = fileName;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
};
