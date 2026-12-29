import { useSuspenseQuery } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';
import { BOMI_CREATABLE_SLOTS } from '../constants/bomiLayers';
import { bomiQueries } from '@/apis/bomi/bomi.query';
import type { BomiCreatableSlot } from '../constants/bomiLayers';
import type { BomiItem, BomiItemImage } from '@/apis/bomi/bomi.api';

const getBaseImages = (item?: BomiItem) =>
  item?.images.filter(({ role }) => role === 'BASE') ?? [];

interface UseBomiTryOnLayersParams {
  slot: BomiCreatableSlot;
  // 새로 만드는 아이템의 레이어. object URL로 그린다.
  newLayers: BomiItemImage[];
}

export const useBomiTryOnLayers = ({
  slot,
  newLayers,
}: UseBomiTryOnLayersParams) => {
  const { data: items } = useSuspenseQuery(bomiQueries.items());
  // 고르지 않은 슬롯은 디폴트 착용 아이템을 입힌다. null은 비운 슬롯이다.
  const [pickedItemIds, setPickedItemIds] = useState<
    Partial<Record<BomiCreatableSlot, number | null>>
  >({});

  const pickItem = useCallback(
    (pickedSlot: BomiCreatableSlot, itemId: number | null) => {
      setPickedItemIds((prev) => ({ ...prev, [pickedSlot]: itemId }));
    },
    [],
  );

  return useMemo(() => {
    const slotOptions = BOMI_CREATABLE_SLOTS.filter(
      (otherSlot) => otherSlot !== slot,
    ).map((otherSlot) => {
      const slotItems = items.filter((item) => item.slot === otherSlot);
      const picked = pickedItemIds[otherSlot];
      const pickedItemId =
        picked !== undefined
          ? picked
          : (slotItems.find(({ isDefault }) => isDefault)?.id ?? null);
      return { slot: otherSlot, items: slotItems, pickedItemId };
    });

    const bodyItems = items.filter((item) => item.slot === 'BODY');
    const bodyLayers = getBaseImages(
      bodyItems.find(({ isDefault }) => isDefault) ?? bodyItems[0],
    );
    const otherLayers = slotOptions.flatMap(
      ({ items: slotItems, pickedItemId }) =>
        getBaseImages(slotItems.find(({ id }) => id === pickedItemId)),
    );
    const layers = [...bodyLayers, ...otherLayers, ...newLayers].sort(
      (a, b) => a.zIndex - b.zIndex,
    );

    return { slotOptions, bodyLayers, layers, pickItem };
  }, [items, newLayers, pickItem, pickedItemIds, slot]);
};
