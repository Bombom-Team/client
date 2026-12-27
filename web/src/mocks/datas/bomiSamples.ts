import type { BomiLook } from '@/apis/bomi/bomi.api';

// 봄이 꾸미기 목업(handlers/bomi.ts)의 아이템 id. 꾸민 적 없는 회원(null)도 섞어 둔다.
export const BOMI_SAMPLES: (BomiLook | null)[] = [
  {
    pose: 'STANDING',
    items: {
      hair: 11,
      face: 4,
      top: 5,
      bottom: 6,
      shoes: 7,
      head: null,
      neck: 9,
      back: 10,
    },
  },
  {
    pose: 'STANDING',
    items: {
      hair: 1,
      face: 4,
      top: 5,
      bottom: 6,
      shoes: 7,
      head: null,
      neck: null,
      back: null,
    },
  },
  {
    pose: 'STANDING',
    items: {
      hair: 11,
      face: 3,
      top: 5,
      bottom: 6,
      shoes: 7,
      head: null,
      neck: 9,
      back: null,
    },
  },
  {
    pose: 'STANDING',
    items: {
      hair: 11,
      face: 4,
      top: 5,
      bottom: 6,
      shoes: 7,
      head: 8,
      neck: null,
      back: null,
    },
  },
  null,
  {
    pose: 'STANDING',
    items: {
      hair: 1,
      face: 3,
      top: 5,
      bottom: 6,
      shoes: 7,
      head: null,
      neck: null,
      back: 10,
    },
  },
];
