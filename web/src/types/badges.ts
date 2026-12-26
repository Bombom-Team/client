import type { components } from '@/types/openapi';

// 배지가 하나도 없는 회원은 서버가 null을 준다.
export type Badges = components['schemas']['BadgesResponse'] | null;

export type MonthlyReadingBadgeGrade = 'GOLD' | 'SILVER' | 'BRONZE';

export type StreakBadgeTier =
  components['schemas']['StreakBadgeResponse']['tier'];
