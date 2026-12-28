import { BOMI_SLOT_LABELS } from '../constants/bomi';
import {
  BOMI_CREATABLE_SLOTS,
  BOMI_LAYER_TEMPLATES,
} from '../constants/bomiLayers';
import type { BomiCreatableSlot } from '../constants/bomiLayers';

type BomiLayerSuffix = 'sleeve' | 'back' | 'blink';

// 접미사는 같은 아이템의 두 번째 칸을 가리키며, 칸의 key와 이름이 같다
const SUFFIX_SLOTS: Record<BomiLayerSuffix, BomiCreatableSlot> = {
  sleeve: 'TOP',
  back: 'HAIR',
  blink: 'FACE',
};

// AI 프롬프트가 정한 이름 형식: 업로드용 {번호}-{슬롯}-{설명}[-접미사].png, 확인용 check-{설명}.png
export const parseBomiLayerFileName = (fileName: string) => {
  const baseName = fileName.replace(/\.[^.]+$/, '').toLowerCase();
  const slotToken = baseName.match(/^\d+-([a-z]+)(?:-|$)/)?.[1].toUpperCase();
  const suffix = baseName.match(/-(sleeve|back|blink)$/)?.[1] as
    | BomiLayerSuffix
    | undefined;
  return {
    isCheckImage: baseName.startsWith('check-'),
    slot: BOMI_CREATABLE_SLOTS.find((slot) => slot === slotToken) ?? null,
    suffix: suffix ?? null,
  };
};

interface GetBomiLayerAutoFillParams {
  fileName: string;
  currentSlot: BomiCreatableSlot;
  selectedKey: string;
  // 이미지를 올렸거나 변환 중인 칸이 있으면 슬롯을 바꾸지 않아 입력을 지킨다
  hasFilledLayer: boolean;
}

export type BomiLayerAutoFill =
  | { kind: 'skip'; notice: string }
  | {
      kind: 'upload';
      targetSlot: BomiCreatableSlot;
      targetKey: string;
      zIndex: number;
      notice: string | null;
    };

export const getBomiLayerAutoFill = ({
  fileName,
  currentSlot,
  selectedKey,
  hasFilledLayer,
}: GetBomiLayerAutoFillParams): BomiLayerAutoFill => {
  const { isCheckImage, slot, suffix } = parseBomiLayerFileName(fileName);
  if (isCheckImage) {
    return {
      kind: 'skip',
      notice:
        '확인용 이미지(check-*)는 올리지 않아요. 업로드용 파일을 골라 주세요.',
    };
  }

  const shouldSwitch = slot !== null && slot !== currentSlot && !hasFilledLayer;
  const targetSlot = shouldSwitch ? slot : currentSlot;
  const templates = BOMI_LAYER_TEMPLATES[targetSlot];

  if (suffix && SUFFIX_SLOTS[suffix] !== targetSlot) {
    return {
      kind: 'skip',
      notice: `-${suffix} 파일은 ${BOMI_SLOT_LABELS[SUFFIX_SLOTS[suffix]]} 슬롯에만 넣을 수 있어요. ${BOMI_SLOT_LABELS[targetSlot]} 슬롯에는 넣지 않았어요.`,
    };
  }

  // 슬롯이 그대로면 사용자가 고른 칸을 존중하고, 슬롯을 바꿀 때만 이름으로 칸을 정한다
  const selectedTemplate = shouldSwitch
    ? undefined
    : templates.find(({ key }) => key === selectedKey);
  const suffixTemplate = suffix
    ? templates.find(({ key }) => key === suffix)
    : undefined;
  const targetTemplate = selectedTemplate ?? suffixTemplate ?? templates[0];
  const isSuffixMismatch =
    selectedTemplate !== undefined &&
    suffixTemplate !== undefined &&
    selectedTemplate.key !== suffixTemplate.key;

  let notice: string | null = null;
  if (isSuffixMismatch) {
    notice = `파일 이름은 ${suffixTemplate.label} 칸용(-${suffix})이에요. 고른 ${selectedTemplate.label} 칸에 넣었어요.`;
  } else if (shouldSwitch) {
    notice = `파일 이름을 보고 슬롯을 ${BOMI_SLOT_LABELS[targetSlot]}(으)로 골랐어요.`;
  } else if (slot !== null && slot !== currentSlot) {
    notice = `파일 이름은 ${BOMI_SLOT_LABELS[slot]} 슬롯이에요. 이미 올린 레이어가 있어 슬롯은 그대로 뒀어요.`;
  }

  return {
    kind: 'upload',
    targetSlot,
    targetKey: targetTemplate.key,
    zIndex: targetTemplate.zIndex,
    notice,
  };
};
