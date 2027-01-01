import { BOMI_MEMBER_SORTS } from '../constants/bomi';
import type { BomiMemberSort } from '@/apis/bomi/bomi.api';

export const isBomiMemberSort = (value: unknown): value is BomiMemberSort =>
  BOMI_MEMBER_SORTS.some((sort) => sort === value);
