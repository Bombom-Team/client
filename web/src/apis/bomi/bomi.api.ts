import { fetcher } from '@bombom/shared/apis';

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
// BODY는 모든 봄이 밑에 까는 맨몸이다. 회원이 고르거나 저장하는 슬롯이 아니다.
export type BomiSlot =
  | 'BODY'
  | 'HAIR'
  | 'FACE'
  | 'TOP'
  | 'BOTTOM'
  | 'SHOES'
  | 'HEAD'
  | 'NECK'
  | 'BACK';

// 착용 정보(items)에 담기는 슬롯
export type BomiWornSlot = Exclude<BomiSlot, 'BODY'>;

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export type BomiPose = 'STANDING';

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
// BASE는 항상 겹치는 이미지, BLINK는 눈을 깜빡이는 순간에만 보이는 이미지
export type BomiImageRole = 'BASE' | 'BLINK';

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface BomiItemImage {
  pose: BomiPose;
  role: BomiImageRole;
  imageUrl: string;
  zIndex: number;
}

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface BomiItem {
  id: number;
  name: string;
  slot: BomiSlot;
  // 모든 회원이 가진 아이템(기본 헤어·표정·옷)
  isBasic: boolean;
  // 꾸민 적 없는 회원이 슬롯마다 착용하는 아이템
  isDefault: boolean;
  images: BomiItemImage[];
}

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export type GetBomiItemsResponse = BomiItem[];

export const getBomiItems = async () => {
  return await fetcher.get<GetBomiItemsResponse>({
    path: '/bomi/items',
  });
};

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface BomiItemIds {
  hair: number;
  face: number;
  top: number;
  bottom: number;
  shoes: number;
  head: number | null;
  neck: number | null;
  back: number | null;
}

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface BomiLook {
  pose: BomiPose;
  items: BomiItemIds;
}

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export interface GetMyBomiResponse extends BomiLook {
  // 운영자가 부여한 아이템만 담긴다. 기본 아이템(isBasic)은 포함되지 않는다.
  ownedItemIds: number[];
}

export const getMyBomi = async () => {
  return await fetcher.get<GetMyBomiResponse>({
    path: '/members/me/bomi',
  });
};

// TODO(BOM-1358): 백엔드 배포 후 OpenAPI 타입으로 교체
export type PutMyBomiParams = BomiLook;

export const putMyBomi = async ({ pose, items }: PutMyBomiParams) => {
  return await fetcher.put({
    path: '/members/me/bomi',
    body: { pose, items: { ...items } },
  });
};
