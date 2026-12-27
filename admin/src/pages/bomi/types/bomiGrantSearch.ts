import type { BomiMemberSort } from '@/apis/bomi/bomi.api';

export interface BomiGrantSearch {
  page: number;
  sort: BomiMemberSort;
  name?: string;
}
