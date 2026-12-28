import {
  BOMI_LAYER_TEMPLATES,
  BOMI_REQUIRED_SLOTS,
  BOMI_SPECIAL_SLOTS,
  MAX_BOMI_ITEM_LAYER_COUNT,
  MAX_BOMI_ITEM_NAME_LENGTH,
} from '../constants/bomiLayers';
import type { BomiCreatableSlot } from '../constants/bomiLayers';
import type { BomiLayerDraft } from '../types/bomiLayerDraft';
import type { BomiSlot } from '@/apis/bomi/bomi.api';

export const createBomiLayerDrafts = (
  slot: BomiCreatableSlot,
): BomiLayerDraft[] =>
  BOMI_LAYER_TEMPLATES[slot].map(({ zIndex, ...template }) => ({
    ...template,
    zIndexInput: String(zIndex),
    isEnabled: !template.isOptional,
    status: 'empty',
    file: null,
    objectUrl: null,
    errorMessage: null,
    notice: null,
  }));

export const isBomiRequiredSlot = (slot: BomiSlot) =>
  BOMI_REQUIRED_SLOTS.includes(slot);

export const canBeSpecialBomiSlot = (slot: BomiSlot) =>
  BOMI_SPECIAL_SLOTS.includes(slot);

interface GetBomiItemFormBlockerParams {
  name: string;
  slot: BomiSlot;
  isBasic: boolean;
  layers: BomiLayerDraft[];
}

// 저장할 수 없는 첫 번째 이유. 저장할 수 있으면 null이다.
export const getBomiItemFormBlocker = ({
  name,
  slot,
  isBasic,
  layers,
}: GetBomiItemFormBlockerParams) => {
  const trimmedName = name.trim();
  if (!trimmedName) return '이름을 입력해 주세요.';
  if (trimmedName.length > MAX_BOMI_ITEM_NAME_LENGTH) {
    return `이름은 ${MAX_BOMI_ITEM_NAME_LENGTH}자 이하로 입력해 주세요.`;
  }
  if (slot === 'BODY') return '맨몸에는 아이템을 추가할 수 없습니다.';
  if (!isBasic && !canBeSpecialBomiSlot(slot)) {
    return '특별 아이템은 머리·목·등 슬롯만 만들 수 있습니다.';
  }

  const enabledLayers = layers.filter(({ isEnabled }) => isEnabled);
  if (
    enabledLayers.length === 0 ||
    enabledLayers.length > MAX_BOMI_ITEM_LAYER_COUNT
  ) {
    return `레이어는 1~${MAX_BOMI_ITEM_LAYER_COUNT}장이어야 합니다.`;
  }
  if (!enabledLayers.some(({ role }) => role === 'BASE')) {
    return '기본 레이어가 한 장 이상 있어야 합니다.';
  }
  if (slot !== 'FACE' && enabledLayers.some(({ role }) => role === 'BLINK')) {
    return '깜빡임 레이어는 표정 슬롯에만 넣을 수 있습니다.';
  }
  if (enabledLayers.some(({ status }) => status === 'processing')) {
    return '이미지를 변환하는 중입니다.';
  }
  const missingLayer = enabledLayers.find(({ status }) => status !== 'ready');
  if (missingLayer) return `${missingLayer.label} 이미지를 올려 주세요.`;

  const zIndices = enabledLayers.map(({ zIndexInput }) =>
    zIndexInput.trim() === '' ? NaN : Number(zIndexInput),
  );
  if (zIndices.some((zIndex) => !Number.isInteger(zIndex))) {
    return 'z-index는 정수로 입력해 주세요.';
  }
  if (new Set(zIndices).size !== zIndices.length) {
    return 'z-index가 겹치지 않게 입력해 주세요.';
  }
  return null;
};
