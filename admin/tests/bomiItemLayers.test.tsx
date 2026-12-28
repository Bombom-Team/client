import { describe, expect, it } from 'vitest';
import {
  getBomiFileSizeError,
  getBomiPixelError,
  hasPngAlphaChannel,
} from '../src/pages/bomi/utils/bomiLayerImage';
import {
  createBomiLayerDrafts,
  getBomiItemFormBlocker,
} from '../src/pages/bomi/utils/bomiLayers';
import type { BomiLayerDraft } from '../src/pages/bomi/types/bomiLayerDraft';

const makePixels = (alphas: number[], width = 900, height = 1230) => {
  const data = new Uint8ClampedArray(width * height * 4).fill(255);
  alphas.forEach((alpha, index) => {
    data[index * 4 + 3] = alpha;
  });
  return { width, height, data };
};

const makePng = (colorType: number, chunkTypes: string[] = []) => {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  const ihdr = [0, 0, 0, 13, ...'IHDR'.split('').map((c) => c.charCodeAt(0))];
  const ihdrData = [0, 0, 3, 132, 0, 0, 4, 206, 8, colorType, 0, 0, 0];
  const crc = [0, 0, 0, 0];
  const chunks = chunkTypes.flatMap((type) => [
    0,
    0,
    0,
    0,
    ...type.split('').map((c) => c.charCodeAt(0)),
    ...crc,
  ]);
  return new Uint8Array([
    ...signature,
    ...ihdr,
    ...ihdrData,
    ...crc,
    ...chunks,
  ]);
};

const readyLayers = (layers: BomiLayerDraft[]) =>
  layers.map((layer) => ({
    ...layer,
    status: layer.isEnabled ? ('ready' as const) : layer.status,
  }));

describe('봄이 레이어 기본값', () => {
  it('상의를 고르면 몸통 30과 소매 40 두 칸을 필수로 만든다', () => {
    const layers = createBomiLayerDrafts('TOP');
    expect(
      layers.map(({ label, zIndexInput, isEnabled }) => [
        label,
        zIndexInput,
        isEnabled,
      ]),
    ).toEqual([
      ['상의 몸통', '30', true],
      ['상의 소매', '40', true],
    ]);
  });

  it('헤어의 뒷머리와 표정의 깜빡임은 꺼진 선택 칸으로 만든다', () => {
    const hair = createBomiLayerDrafts('HAIR');
    const face = createBomiLayerDrafts('FACE');
    expect(hair[1]).toMatchObject({
      zIndexInput: '5',
      isOptional: true,
      isEnabled: false,
    });
    expect(face[1]).toMatchObject({
      zIndexInput: '61',
      role: 'BLINK',
      isEnabled: false,
    });
  });
});

describe('봄이 아이템 저장 가능 여부', () => {
  it('모든 칸이 준비되면 저장할 수 있다', () => {
    const layers = readyLayers(createBomiLayerDrafts('HEAD'));
    expect(
      getBomiItemFormBlocker({
        name: '머리띠',
        slot: 'HEAD',
        isBasic: false,
        layers,
      }),
    ).toBeNull();
  });

  it('이름이 공백뿐이면 막는다', () => {
    const layers = readyLayers(createBomiLayerDrafts('HEAD'));
    expect(
      getBomiItemFormBlocker({
        name: '  ',
        slot: 'HEAD',
        isBasic: true,
        layers,
      }),
    ).toBe('이름을 입력해 주세요.');
  });

  it('필수 슬롯을 특별 아이템으로 만들면 막는다', () => {
    const layers = readyLayers(createBomiLayerDrafts('TOP'));
    expect(
      getBomiItemFormBlocker({
        name: '티',
        slot: 'TOP',
        isBasic: false,
        layers,
      }),
    ).toContain('특별 아이템');
  });

  it('z-index가 겹치면 막는다', () => {
    const layers = readyLayers(createBomiLayerDrafts('TOP')).map((layer) => ({
      ...layer,
      zIndexInput: '30',
    }));
    expect(
      getBomiItemFormBlocker({
        name: '티',
        slot: 'TOP',
        isBasic: true,
        layers,
      }),
    ).toBe('z-index가 겹치지 않게 입력해 주세요.');
  });

  it('켠 선택 칸에 이미지가 없으면 막는다', () => {
    const layers = readyLayers(createBomiLayerDrafts('FACE')).map((layer) => ({
      ...layer,
      isEnabled: true,
    }));
    layers[1] = { ...layers[1], status: 'empty' };
    expect(
      getBomiItemFormBlocker({
        name: '윙크',
        slot: 'FACE',
        isBasic: true,
        layers,
      }),
    ).toBe('표정 깜빡임 이미지를 올려 주세요.');
  });
});

describe('봄이 레이어 이미지 검사', () => {
  it('RGBA PNG와 tRNS 청크가 있는 PNG는 알파 채널이 있다고 본다', () => {
    expect(hasPngAlphaChannel(makePng(6))).toBe(true);
    expect(hasPngAlphaChannel(makePng(3, ['tRNS', 'IDAT']))).toBe(true);
  });

  it('투명도 정보가 없는 RGB PNG는 알파 채널이 없다고 본다', () => {
    expect(hasPngAlphaChannel(makePng(2, ['IDAT']))).toBe(false);
  });

  it('투명 픽셀과 보이는 픽셀이 함께 있으면 통과한다', () => {
    expect(getBomiPixelError(makePixels([0, 255]))).toBeNull();
  });

  it('크기가 다르면 크기를 알려 준다', () => {
    expect(getBomiPixelError(makePixels([0, 255], 900, 1200))).toContain(
      '900×1200',
    );
  });

  it('투명 픽셀이 없으면 막는다', () => {
    expect(getBomiPixelError(makePixels([]))).toContain(
      '투명한 픽셀이 없습니다',
    );
  });

  it('1MB를 넘으면 막는다', () => {
    expect(getBomiFileSizeError(1024 * 1024)).toBeNull();
    expect(getBomiFileSizeError(1024 * 1024 + 1)).toContain('1MB');
  });
});
