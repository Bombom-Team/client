import { ApiError } from '@bombom/shared/apis';
import { describe, expect, it } from 'vitest';
import { BOMI_NOT_FOUND_MESSAGE } from '../src/pages/bomi/constants/bomiErrorMessages';
import { getBomiErrorMessage } from '../src/pages/bomi/utils/bomiError';
import {
  createBomiLayerDrafts,
  getBomiItemFormBlocker,
} from '../src/pages/bomi/utils/bomiLayers';

const MESSAGES = {
  badRequestMessage: '규칙 안내',
  fallbackMessage: '실패했습니다.',
};

describe('봄이 API 오류 문구', () => {
  it('400이면 서버 message 없이 API별 안내만 보여 준다', () => {
    expect(
      getBomiErrorMessage(new ApiError(400, '잘못된 입력값입니다.'), MESSAGES),
    ).toBe('규칙 안내');
  });

  it('404면 아이템을 찾을 수 없다고 알린다', () => {
    expect(getBomiErrorMessage(new ApiError(404, '없음'), MESSAGES)).toBe(
      BOMI_NOT_FOUND_MESSAGE,
    );
  });

  it('500이면 공통 실패 문구에 서버 message를 덧붙인다', () => {
    expect(getBomiErrorMessage(new ApiError(500, '서버 오류'), MESSAGES)).toBe(
      '실패했습니다.\n서버 오류',
    );
  });
});

describe('봄이 아이템 서버 규칙 사전 검사', () => {
  const readyLayers = createBomiLayerDrafts('FACE').map((layer) => ({
    ...layer,
    isEnabled: true,
    status: 'ready' as const,
  }));

  it('맨몸 슬롯이면 막는다', () => {
    expect(
      getBomiItemFormBlocker({
        name: '맨몸',
        slot: 'BODY',
        isBasic: true,
        layers: readyLayers,
      }),
    ).toBe('맨몸에는 아이템을 추가할 수 없습니다.');
  });

  it('켠 레이어가 없으면 막는다', () => {
    expect(
      getBomiItemFormBlocker({
        name: '모자',
        slot: 'HEAD',
        isBasic: true,
        layers: readyLayers.map((layer) => ({ ...layer, isEnabled: false })),
      }),
    ).toBe('레이어는 1~4장이어야 합니다.');
  });

  it('기본 레이어 없이 깜빡임만 있으면 막는다', () => {
    expect(
      getBomiItemFormBlocker({
        name: '윙크',
        slot: 'FACE',
        isBasic: true,
        layers: [readyLayers[1]],
      }),
    ).toBe('기본 레이어가 한 장 이상 있어야 합니다.');
  });

  it('표정이 아닌 슬롯에 깜빡임이 있으면 막는다', () => {
    expect(
      getBomiItemFormBlocker({
        name: '모자',
        slot: 'HEAD',
        isBasic: true,
        layers: readyLayers,
      }),
    ).toBe('깜빡임 레이어는 표정 슬롯에만 넣을 수 있습니다.');
  });
});
