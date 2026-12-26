import type { BomiItem, BomiItemIds, BomiLook } from '@/apis/bomi/bomi.api';

// 조회 응답에서 저장 대상인 착용 값만 골라낸다
export const pickBomiLook = ({ pose, items }: BomiLook): BomiLook => ({
  pose,
  items: { ...items },
});

const OPTIONAL_ITEM_KEYS = ['head', 'neck', 'back'] as const;

// 회수됐거나 카탈로그에서 내려간 아이템을 입고 있으면 저장 요청이 실패하므로, 선택 슬롯이면 미착용으로 바꾼다
export const clearUnavailableItems = (
  look: BomiLook,
  catalogItems: BomiItem[],
  ownedItemIds: number[],
): BomiLook => {
  const isAvailable = (itemId: number) => {
    const item = catalogItems.find(({ id }) => id === itemId);
    return !!item && (item.isBasic || ownedItemIds.includes(item.id));
  };
  const items = { ...look.items };

  OPTIONAL_ITEM_KEYS.forEach((key) => {
    const itemId = items[key];
    if (itemId !== null && !isAvailable(itemId)) {
      items[key] = null;
    }
  });

  return { ...look, items };
};

export const isSameBomiLook = (a: BomiLook, b: BomiLook) =>
  a.pose === b.pose &&
  (Object.keys(a.items) as (keyof BomiItemIds)[]).every(
    (key) => a.items[key] === b.items[key],
  );
