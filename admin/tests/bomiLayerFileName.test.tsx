import { describe, expect, it } from 'vitest';
import {
  getBomiLayerAutoFill,
  parseBomiLayerFileName,
} from '../src/pages/bomi/utils/bomiLayerFileName';

const emptyForm = {
  currentSlot: 'HEAD' as const,
  selectedKey: 'base',
  hasFilledLayer: false,
};

describe('봄이 레이어 파일 이름 해석', () => {
  it('번호-슬롯-설명 형식에서 대소문자와 상관없이 슬롯과 접미사를 읽는다', () => {
    expect(parseBomiLayerFileName('1-TOP-blue-puffer-sleeve.png')).toEqual({
      isCheckImage: false,
      slot: 'TOP',
      suffix: 'sleeve',
    });
    expect(parseBomiLayerFileName('2-head-cream-beanie.PNG')).toMatchObject({
      slot: 'HEAD',
      suffix: null,
    });
  });

  it('형식이 아니거나 맨몸이면 슬롯을 고르지 않는다', () => {
    expect(parseBomiLayerFileName('blue-puffer.png').slot).toBeNull();
    expect(parseBomiLayerFileName('1-BODY-base.png').slot).toBeNull();
  });

  it('check-로 시작하면 확인용 이미지로 본다', () => {
    expect(
      parseBomiLayerFileName('check-body-with-items.png').isCheckImage,
    ).toBe(true);
  });
});

describe('봄이 레이어 자동 채움', () => {
  it('확인용 이미지는 올리지 않고 안내한다', () => {
    expect(
      getBomiLayerAutoFill({ ...emptyForm, fileName: 'check-compare.png' })
        .kind,
    ).toBe('skip');
  });

  it.each([
    ['1-TOP-blue-puffer-sleeve.png', 'TOP', 'sleeve', 40],
    ['1-HAIR-long-back.png', 'HAIR', 'back', 5],
    ['1-FACE-wink-blink.png', 'FACE', 'blink', 61],
  ])(
    '빈 폼에 %s를 올리면 %s 슬롯의 %s 칸에 z %i로 넣는다',
    (fileName, slot, key, zIndex) => {
      expect(getBomiLayerAutoFill({ ...emptyForm, fileName })).toMatchObject({
        kind: 'upload',
        targetSlot: slot,
        targetKey: key,
        zIndex,
      });
    },
  );

  it.each([
    ['1-HAIR-brown-bob.png', 'front', 50],
    ['1-FACE-smile.png', 'base', 60],
  ])(
    '접미사가 없는 %s는 슬롯 기본 칸에 기본 z로 넣는다',
    (fileName, key, zIndex) => {
      expect(getBomiLayerAutoFill({ ...emptyForm, fileName })).toMatchObject({
        targetKey: key,
        zIndex,
      });
    },
  );

  it('접미사가 슬롯과 맞지 않으면 칸을 만들지 않고 안내만 한다', () => {
    const autoFill = getBomiLayerAutoFill({
      ...emptyForm,
      fileName: '1-TOP-tee-blink.png',
    });
    expect(autoFill.kind).toBe('skip');
    expect(autoFill.notice).toContain('표정 슬롯에만');
  });

  it('같은 슬롯이면 고른 칸에 넣고 안내하지 않는다', () => {
    expect(
      getBomiLayerAutoFill({
        fileName: '1-TOP-blue-puffer.png',
        currentSlot: 'TOP',
        selectedKey: 'body',
        hasFilledLayer: true,
      }),
    ).toMatchObject({
      targetSlot: 'TOP',
      targetKey: 'body',
      zIndex: 30,
      notice: null,
    });
  });

  it('표정 깜빡임 칸에 접미사 없는 파일을 고르면 그 칸에 61로 넣는다', () => {
    expect(
      getBomiLayerAutoFill({
        fileName: 'wink.png',
        currentSlot: 'FACE',
        selectedKey: 'blink',
        hasFilledLayer: true,
      }),
    ).toMatchObject({ targetKey: 'blink', zIndex: 61, notice: null });
  });

  it('접미사가 고른 칸과 다르면 고른 칸에 넣고 안내한다', () => {
    const autoFill = getBomiLayerAutoFill({
      fileName: '1-TOP-tee-sleeve.png',
      currentSlot: 'TOP',
      selectedKey: 'body',
      hasFilledLayer: true,
    });
    expect(autoFill).toMatchObject({ targetKey: 'body', zIndex: 30 });
    expect(autoFill.notice).toContain('상의 소매 칸용');
  });

  it('이미 올린 레이어가 있으면 다른 슬롯 이름이어도 슬롯을 바꾸지 않고 안내만 한다', () => {
    const autoFill = getBomiLayerAutoFill({
      fileName: '2-HEAD-cream-beanie.png',
      currentSlot: 'TOP',
      selectedKey: 'body',
      hasFilledLayer: true,
    });
    expect(autoFill).toMatchObject({ targetSlot: 'TOP', targetKey: 'body' });
    expect(autoFill.notice).toContain('머리 슬롯');
  });
});
