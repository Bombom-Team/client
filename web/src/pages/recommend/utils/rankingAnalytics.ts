import { trackEvent } from '@/libs/googleAnalytics/gaEvents';
import type { Device } from '@bombom/shared/ui-web';

const RANKING_EVENT_CATEGORY = 'Ranking';

const DEVICE_LABEL_MAP: Record<Device, string> = {
  mobile: 'mobile',
  tablet: 'tablet',
  pc: 'desktop',
};

export type RankingTabLabel = 'monthly' | 'streak';

export type RankingItemClickLabel =
  | 'challenge_badge'
  | 'ranking_badge'
  | 'streak_badge'
  | 'streak_shield'
  | 'refresh_info'
  | 'streak_info';

export const trackRankingImpression = (device: Device) => {
  trackEvent({
    category: RANKING_EVENT_CATEGORY,
    action: '랭킹 노출',
    label: DEVICE_LABEL_MAP[device],
  });
};

export const trackRankingTabClick = (tab: RankingTabLabel) => {
  trackEvent({
    category: RANKING_EVENT_CATEGORY,
    action: '랭킹 탭 클릭',
    label: tab,
  });
};

export const trackRankingItemClick = (target: RankingItemClickLabel) => {
  trackEvent({
    category: RANKING_EVENT_CATEGORY,
    action: '랭킹 항목 클릭',
    label: target,
  });
};
