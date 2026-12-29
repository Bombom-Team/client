import { BOMI_IMAGE_SIZE, MAX_BOMI_IMAGE_BYTES } from '../constants/bomiLayers';

interface PixelSource {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
// 4: 회색조+알파, 6: RGBA
const PNG_ALPHA_COLOR_TYPES = [4, 6];

const readChunkType = (bytes: Uint8Array, offset: number) =>
  String.fromCharCode(...bytes.slice(offset, offset + 4));

// 색 형식이 알파를 갖거나, 팔레트·단색 PNG에 투명도(tRNS) 청크가 있으면 알파 채널이 있다
export const hasPngAlphaChannel = (bytes: Uint8Array) => {
  if (PNG_SIGNATURE.some((byte, index) => bytes[index] !== byte)) return false;
  if (PNG_ALPHA_COLOR_TYPES.includes(bytes[25])) return true;

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = PNG_SIGNATURE.length;
  while (offset + 8 <= bytes.length) {
    const length = view.getUint32(offset);
    const type = readChunkType(bytes, offset + 4);
    if (type === 'tRNS') return true;
    if (type === 'IDAT' || type === 'IEND') return false;
    offset += length + 12;
  }
  return false;
};

export const getBomiPixelError = ({ width, height, data }: PixelSource) => {
  if (width !== BOMI_IMAGE_SIZE.width || height !== BOMI_IMAGE_SIZE.height) {
    return `크기가 ${width}×${height}입니다. ${BOMI_IMAGE_SIZE.width}×${BOMI_IMAGE_SIZE.height}로 맞춰 주세요.`;
  }
  let hasTransparentPixel = false;
  let hasVisiblePixel = false;
  for (let index = 3; index < data.length; index += 4) {
    if (data[index] === 0) hasTransparentPixel = true;
    else hasVisiblePixel = true;
    if (hasTransparentPixel && hasVisiblePixel) return null;
  }
  if (!hasVisiblePixel) return '모든 픽셀이 투명합니다.';
  return '투명한 픽셀이 없습니다. 배경을 투명하게 지워 주세요.';
};

export const getBomiFileSizeError = (byteLength: number) => {
  if (byteLength <= MAX_BOMI_IMAGE_BYTES) return null;
  const megabytes = (byteLength / 1024 / 1024).toFixed(2);
  return `AVIF 용량이 ${megabytes}MB입니다. 1MB 이하로 줄여 주세요.`;
};

const getImageKind = (file: File) => {
  const extension = file.name.split('.').pop()?.toLowerCase();
  if (file.type === 'image/png' || extension === 'png') return 'png';
  if (file.type === 'image/avif' || extension === 'avif') return 'avif';
  return null;
};

const readImageData = async (file: File) => {
  const bitmap = await createImageBitmap(file, { premultiplyAlpha: 'none' });
  try {
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) throw new Error('canvas를 쓸 수 없습니다.');
    context.drawImage(bitmap, 0, 0);
    return context.getImageData(0, 0, bitmap.width, bitmap.height);
  } finally {
    bitmap.close();
  }
};

const encodeAvif = async (imageData: ImageData, fileName: string) => {
  const { default: encode } = await import('@jsquash/avif/encode.js');
  const buffer = await encode(imageData, { quality: 75 });
  return new File([buffer], fileName.replace(/\.png$/i, '.avif'), {
    type: 'image/avif',
  });
};

// 검사를 통과한 AVIF 파일을 돌려준다. 실패하면 화면에 보여 줄 이유를 담아 던진다.
export const prepareBomiLayerImage = async (file: File) => {
  const kind = getImageKind(file);
  if (!kind) throw new Error('PNG 또는 AVIF 파일만 올릴 수 있습니다.');

  if (kind === 'png') {
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!hasPngAlphaChannel(bytes)) {
      throw new Error('알파 채널이 없는 PNG입니다. 투명 PNG로 저장해 주세요.');
    }
  }

  let imageData: ImageData;
  try {
    imageData = await readImageData(file);
  } catch {
    throw new Error(
      '이미지를 읽지 못했습니다. 파일이 손상되지 않았는지 확인해 주세요.',
    );
  }

  const pixelError = getBomiPixelError(imageData);
  if (pixelError) throw new Error(pixelError);

  let avifFile = file;
  if (kind === 'png') {
    try {
      avifFile = await encodeAvif(imageData, file.name);
    } catch {
      throw new Error('AVIF로 변환하지 못했습니다.');
    }
  }

  const sizeError = getBomiFileSizeError(avifFile.size);
  if (sizeError) throw new Error(sizeError);
  return avifFile;
};
