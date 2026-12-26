import type { BomiItemIds, BomiLook } from '@/apis/bomi/bomi.api';

// 조회 응답에서 저장 대상인 착용 값만 골라낸다
export const pickBomiLook = ({ pose, items }: BomiLook): BomiLook => ({
  pose,
  items: { ...items },
});

export const isSameBomiLook = (a: BomiLook, b: BomiLook) =>
  a.pose === b.pose &&
  (Object.keys(a.items) as (keyof BomiItemIds)[]).every(
    (key) => a.items[key] === b.items[key],
  );
