import type { BomiLook } from '@/apis/bomi/bomi.api';

// 랭킹에서 봄이를 크게 볼 회원. 봄이가 없으면 기본 모습으로 보여 준다(RankerBomi).
export interface RankerBomiTarget {
  nickname: string;
  bomi: BomiLook | null;
  // 이름 아래에 보여 줄 순위 정보. 예: '2위 · 130 XP'
  caption: string;
}
