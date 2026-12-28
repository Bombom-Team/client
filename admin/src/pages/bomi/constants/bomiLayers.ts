import type { BomiLayerRole, BomiSlot } from '@/apis/bomi/bomi.api';

export type BomiCreatableSlot = Exclude<BomiSlot, 'BODY'>;

export interface BomiLayerTemplate {
  key: string;
  label: string;
  zIndex: number;
  role: BomiLayerRole;
  isOptional: boolean;
}

export const BOMI_LAYER_TEMPLATES: Record<
  BomiCreatableSlot,
  BomiLayerTemplate[]
> = {
  HAIR: [
    {
      key: 'front',
      label: '헤어',
      zIndex: 50,
      role: 'BASE',
      isOptional: false,
    },
    { key: 'back', label: '뒷머리', zIndex: 5, role: 'BASE', isOptional: true },
  ],
  FACE: [
    { key: 'base', label: '표정', zIndex: 60, role: 'BASE', isOptional: false },
    {
      key: 'blink',
      label: '표정 깜빡임',
      zIndex: 61,
      role: 'BLINK',
      isOptional: true,
    },
  ],
  TOP: [
    {
      key: 'body',
      label: '상의 몸통',
      zIndex: 30,
      role: 'BASE',
      isOptional: false,
    },
    {
      key: 'sleeve',
      label: '상의 소매',
      zIndex: 40,
      role: 'BASE',
      isOptional: false,
    },
  ],
  BOTTOM: [
    { key: 'base', label: '하의', zIndex: 20, role: 'BASE', isOptional: false },
  ],
  SHOES: [
    { key: 'base', label: '신발', zIndex: 10, role: 'BASE', isOptional: false },
  ],
  HEAD: [
    { key: 'base', label: '머리', zIndex: 80, role: 'BASE', isOptional: false },
  ],
  NECK: [
    { key: 'base', label: '목', zIndex: 70, role: 'BASE', isOptional: false },
  ],
  BACK: [
    { key: 'base', label: '등', zIndex: 45, role: 'BASE', isOptional: false },
  ],
};

export const BOMI_CREATABLE_SLOTS = Object.keys(
  BOMI_LAYER_TEMPLATES,
) as BomiCreatableSlot[];

// 비공개로 바꾸면 입은 회원을 기본 아이템으로 갈아입히는 슬롯. 나머지는 벗긴다.
export const BOMI_REQUIRED_SLOTS: BomiSlot[] = [
  'HAIR',
  'FACE',
  'TOP',
  'BOTTOM',
  'SHOES',
];

// 특별 아이템(부여한 회원만 가짐)으로 만들 수 있는 슬롯
export const BOMI_SPECIAL_SLOTS: BomiSlot[] = ['HEAD', 'NECK', 'BACK'];

export const BOMI_BODY_Z_INDEX = 7;

export const BOMI_IMAGE_SIZE = { width: 900, height: 1230 };

export const BOMI_PROFILE_CIRCLE = { centerX: 450, centerY: 450, radius: 375 };

export const MAX_BOMI_IMAGE_BYTES = 1024 * 1024;

export const MAX_BOMI_ITEM_NAME_LENGTH = 50;

export const MAX_BOMI_ITEM_LAYER_COUNT = 4;
