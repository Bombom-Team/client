import type { LeagueTier } from '@/apis/league/league.api';
import type { Badges } from '@/types/badges';

// 독서왕 네 탭(월간·연속·루키·연간)이 같은 모양으로 그리는 한 사람의 순위
export interface ReadingKingRank {
  rank: number;
  nickname: string;
  // 시상대 카드에 넣는 짧은 수치. '127개 읽음'
  podiumText: string;
  // 목록 줄의 이름 아래 설명. '가입 21일째 · 37개 읽음'
  rowText: string;
  leagueTier: LeagueTier | null;
  badges: Badges;
  // 연간은 어제와 견주지 않아 변동이 없다.
  rankChange?: number | null;
  isNew?: boolean;
}
