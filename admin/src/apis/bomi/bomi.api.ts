import { fetcher } from '@bombom/shared/apis';
import type { PageableResponse } from '@/apis/types/PageableResponse';

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export type BomiSlot =
  | 'HAIR'
  | 'FACE'
  | 'TOP'
  | 'BOTTOM'
  | 'SHOES'
  | 'HEAD'
  | 'NECK'
  | 'BACK'
  // 착용 슬롯이 아니라 모든 봄이 맨 아래에 깔리는 맨몸이다
  | 'BODY';

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface BomiItem {
  id: number;
  name: string;
  slot: BomiSlot;
  // 모든 회원이 가진 아이템. 부여·회수 대상이 아니다.
  isBasic: boolean;
  isDefault: boolean;
  // STANDING 포즈의 BASE 이미지(z 오름차순). 상의처럼 2장일 수 있다.
  previewImageUrls: string[];
  // 기본 아이템은 보유 행을 만들지 않아 0이다
  ownerCount: number;
}

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export type GetBomiItemsResponse = BomiItem[];

export const getBomiItems = async () => {
  return fetcher.get<GetBomiItemsResponse>({
    path: '/bomi/items',
  });
};

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface BomiItemOwner {
  memberId: number;
  nickname: string;
  email: string;
  grantedAt: string;
  isEquipped: boolean;
}

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface GetBomiItemOwnersParams {
  itemId: number;
  page?: number;
  size?: number;
}

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export type GetBomiItemOwnersResponse = PageableResponse<BomiItemOwner>;

export const getBomiItemOwners = async ({
  itemId,
  ...query
}: GetBomiItemOwnersParams) => {
  return fetcher.get<GetBomiItemOwnersResponse>({
    path: `/bomi/items/${itemId}/owners`,
    query,
  });
};

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface PostBomiItemOwnersParams {
  itemId: number;
  // 1~100명. 이미 가진 회원은 서버가 건너뛴다.
  memberIds: number[];
}

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface PostBomiItemOwnersResponse {
  grantedCount: number;
  skippedCount: number;
}

export const postBomiItemOwners = async ({
  itemId,
  memberIds,
}: PostBomiItemOwnersParams) => {
  return fetcher.post<{ memberIds: number[] }, PostBomiItemOwnersResponse>({
    path: `/bomi/items/${itemId}/owners`,
    body: { memberIds },
  });
};

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface DeleteBomiItemOwnerParams {
  itemId: number;
  memberId: number;
}

// 착용 중이면 서버가 그 슬롯도 비운다. 보유하지 않은 회원이어도 성공한다.
export const deleteBomiItemOwner = async ({
  itemId,
  memberId,
}: DeleteBomiItemOwnerParams) => {
  return fetcher.delete<never, void>({
    path: `/bomi/items/${itemId}/owners/${memberId}`,
  });
};

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export type BomiMemberSort =
  | 'MEDAL_COUNT'
  | 'BEST_STREAK'
  | 'YEARLY_READ_COUNT'
  // 가입일 오래된 순. 나머지 지표는 많은 순이다.
  | 'JOINED_AT';

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface BomiMember {
  memberId: number;
  nickname: string;
  email: string;
  medalCount: number;
  goldMedalCount: number;
  silverMedalCount: number;
  bronzeMedalCount: number;
  // 스트릭 배지 단계값(7·15·30·50·100…500). 없으면 0
  bestStreakDays: number;
  // 올해 누적 읽은 수
  yearlyReadCount: number;
  joinedAt: string;
  // itemId를 넘기지 않으면 null
  owned: boolean | null;
}

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export type GetBomiMembersParams = {
  sort?: BomiMemberSort;
  name?: string;
  itemId?: number;
  page?: number;
  size?: number;
};

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export type GetBomiMembersResponse = PageableResponse<BomiMember>;

export const getBomiMembers = async (params: GetBomiMembersParams) => {
  return fetcher.get<GetBomiMembersResponse>({
    path: '/bomi/members',
    query: params,
  });
};
