import type { BomiMemberSort, BomiSlot } from '@/apis/bomi/bomi.api';

export const BOMI_SLOT_LABELS: Record<BomiSlot, string> = {
  HAIR: '헤어',
  FACE: '표정',
  TOP: '상의',
  BOTTOM: '하의',
  SHOES: '신발',
  HEAD: '머리',
  NECK: '목',
  BACK: '등',
  BODY: '맨몸',
};

export const BOMI_SLOTS = Object.keys(BOMI_SLOT_LABELS) as BomiSlot[];

export const BOMI_MEMBER_SORT_OPTIONS: {
  value: BomiMemberSort;
  label: string;
}[] = [
  { value: 'MEDAL_COUNT', label: '메달 많은 순' },
  { value: 'BEST_STREAK', label: '최고 연속 읽기 순' },
  { value: 'YEARLY_READ_COUNT', label: '올해 읽은 수 순' },
  { value: 'JOINED_AT', label: '가입일 오래된 순' },
];

export const BOMI_MEMBER_SORTS = BOMI_MEMBER_SORT_OPTIONS.map(
  ({ value }) => value,
);

// 서버가 한 번에 부여할 수 있는 최대 인원
export const MAX_GRANT_MEMBER_COUNT = 100;
