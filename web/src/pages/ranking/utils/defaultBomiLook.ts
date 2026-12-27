import type { BomiItem, BomiLook, BomiWornSlot } from '@/apis/bomi/bomi.api';

// 꾸민 적 없는 회원의 모습. 카탈로그에서 슬롯마다 기본(isDefault) 아이템을 고른다.
// 필수 슬롯의 기본 아이템이 없으면(카탈로그를 못 받은 경우 등) null을 돌려준다.
export const getDefaultBomiLook = (
  catalogItems: BomiItem[],
): BomiLook | null => {
  const findDefaultId = (slot: BomiWornSlot) =>
    catalogItems.find((item) => item.slot === slot && item.isDefault)?.id;

  const hair = findDefaultId('HAIR');
  const face = findDefaultId('FACE');
  const top = findDefaultId('TOP');
  const bottom = findDefaultId('BOTTOM');
  const shoes = findDefaultId('SHOES');

  if (
    hair === undefined ||
    face === undefined ||
    top === undefined ||
    bottom === undefined ||
    shoes === undefined
  ) {
    return null;
  }

  return {
    pose: 'STANDING',
    items: {
      hair,
      face,
      top,
      bottom,
      shoes,
      head: findDefaultId('HEAD') ?? null,
      neck: findDefaultId('NECK') ?? null,
      back: findDefaultId('BACK') ?? null,
    },
  };
};
