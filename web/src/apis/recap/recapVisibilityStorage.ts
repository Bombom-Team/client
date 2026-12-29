import { campaign } from '@/constants/recapCampaign';
import { createStorage } from '@/utils/localStorage';
import type { Period } from './recap.api';

export const VISIBILITY_CACHE_MS = 7 * 24 * 60 * 60 * 1000;

// 최근 계정의 노출 여부만 보관한다. 리캡 본문은 저장하지 않는다.
export const recapVisibilityStorage = createStorage<{
  memberId: number;
  startDate: string;
  endDate: string;
  visible: boolean;
  updatedAt: number;
}>('bombom_recap_visibility');

export const readRecapVisibility = (memberId: number, period: Period) => {
  const cached = recapVisibilityStorage.get();
  const now = Date.now();
  if (
    !cached ||
    cached.memberId !== memberId ||
    cached.startDate !== period.startDate ||
    cached.endDate !== period.endDate ||
    typeof cached.visible !== 'boolean' ||
    !Number.isFinite(cached.updatedAt) ||
    cached.updatedAt < campaign.from ||
    cached.updatedAt > now ||
    now - cached.updatedAt >= VISIBILITY_CACHE_MS ||
    now >= campaign.until
  ) {
    return undefined;
  }
  return cached;
};
