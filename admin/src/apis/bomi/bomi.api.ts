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
export type BomiLayerRole = 'BASE' | 'BLINK';

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface BomiItemImage {
  imageUrl: string;
  zIndex: number;
  role: BomiLayerRole;
}

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface BomiItem {
  id: number;
  name: string;
  slot: BomiSlot;
  // 모든 회원이 가진 아이템. 부여·회수 대상이 아니다.
  isBasic: boolean;
  // 슬롯의 디폴트 착용 아이템. 비공개로 바꾸면 이 아이템으로 갈아입힌다.
  isDefault: boolean;
  isVisible: boolean;
  // 슬롯 안 표시 순서(1부터)
  displayOrder: number;
  // STANDING 포즈의 BASE 이미지(z 오름차순). 상의처럼 2장일 수 있다.
  previewImageUrls: string[];
  // STANDING 포즈의 BASE·BLINK 레이어(z 오름차순)
  images: BomiItemImage[];
  // 보유 기록 수. 기본 아이템은 새로 만들지 않지만, 특별에서 기본으로 바꾼 아이템은 기록이 남아 있다.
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
export interface PostBomiItemImagesParams {
  slot: BomiSlot;
  // 1~4장, AVIF 900×1230, 1MB 이하
  images: File[];
}

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface PostBomiItemImagesResponse {
  // 요청한 images 순서와 같다
  imageUrls: string[];
}

export const postBomiItemImages = async ({
  slot,
  images,
}: PostBomiItemImagesParams) => {
  const formData = new FormData();
  formData.append('slot', slot);
  images.forEach((image) => formData.append('images', image));

  return fetcher.post<FormData, PostBomiItemImagesResponse>({
    path: '/bomi/items/images',
    body: formData,
  });
};

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export type PostBomiItemParams = {
  name: string;
  slot: BomiSlot;
  isBasic: boolean;
  // imageUrl은 postBomiItemImages가 돌려준 주소만 받는다
  layers: BomiItemImage[];
};

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export type PostBomiItemResponse = BomiItem;

export const postBomiItem = async (params: PostBomiItemParams) => {
  return fetcher.post<PostBomiItemParams, PostBomiItemResponse>({
    path: '/bomi/items',
    body: params,
  });
};

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface PatchBomiItemParams {
  itemId: number;
  name: string;
}

export const patchBomiItem = async ({ itemId, name }: PatchBomiItemParams) => {
  return fetcher.patch<{ name: string }, void>({
    path: `/bomi/items/${itemId}`,
    body: { name },
  });
};

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface DeleteBomiItemResponse {
  // 입고 있다가 갈아입히거나 벗긴 회원 수
  redressedCount: number;
  // 지운 보유 기록 수
  revokedOwnerCount: number;
}

export const deleteBomiItem = async (itemId: number) => {
  return fetcher.delete<never, DeleteBomiItemResponse>({
    path: `/bomi/items/${itemId}`,
  });
};

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface PatchBomiItemBasicParams {
  itemId: number;
  isBasic: boolean;
}

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface PatchBomiItemBasicResponse {
  isBasic: boolean;
  // 특별로 바꾸며 갈아입히거나 벗긴, 보유 기록 없는 회원 수. 기본으로 바꾸면 0이다.
  redressedCount: number;
}

export const patchBomiItemBasic = async ({
  itemId,
  isBasic,
}: PatchBomiItemBasicParams) => {
  return fetcher.patch<{ isBasic: boolean }, PatchBomiItemBasicResponse>({
    path: `/bomi/items/${itemId}/basic`,
    body: { isBasic },
  });
};

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface GetBomiItemWearerCountResponse {
  wearerCount: number;
}

export const getBomiItemWearerCount = async (itemId: number) => {
  return fetcher.get<GetBomiItemWearerCountResponse>({
    path: `/bomi/items/${itemId}/wearers/count`,
  });
};

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface PatchBomiItemVisibilityParams {
  itemId: number;
  isVisible: boolean;
}

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface PatchBomiItemVisibilityResponse {
  isVisible: boolean;
  // 비공개로 바꾸며 갈아입히거나 벗긴 회원 수
  redressedCount: number;
}

export const patchBomiItemVisibility = async ({
  itemId,
  isVisible,
}: PatchBomiItemVisibilityParams) => {
  return fetcher.patch<{ isVisible: boolean }, PatchBomiItemVisibilityResponse>(
    {
      path: `/bomi/items/${itemId}/visibility`,
      body: { isVisible },
    },
  );
};

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export type PutBomiItemOrderParams = {
  slot: BomiSlot;
  // 비공개를 포함한 그 슬롯 아이템 전체. 서버 목록과 다르면 400이다.
  itemIds: number[];
};

export const putBomiItemOrder = async (params: PutBomiItemOrderParams) => {
  return fetcher.put<PutBomiItemOrderParams, void>({
    path: '/bomi/items/order',
    body: params,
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

// 자주 바뀌는 AI 프롬프트라 코드에 넣지 않고 S3에서 받는다. 어드민 서버 계약이 아니라 fetcher를 쓰지 않는다.
const BOMI_ITEM_PROMPT_URL =
  'https://bombom-bomi.s3.ap-northeast-2.amazonaws.com/guides/item-prompt.md';

export const getBomiItemPrompt = async () => {
  const response = await fetch(BOMI_ITEM_PROMPT_URL, {
    mode: 'cors',
    cache: 'no-store',
  });
  if (!response.ok) throw new Error(`프롬프트 조회 실패 (${response.status})`);
  return response.text();
};
