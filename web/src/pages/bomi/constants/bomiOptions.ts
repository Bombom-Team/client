import {
  Crown,
  Footprints,
  Medal,
  PersonStanding,
  Scissors,
  Shirt,
  Smile,
} from 'lucide-react';
import type { BomiItemIds, BomiPose, BomiSlot } from '@/apis/bomi/bomi.api';
import type { ComponentType, SVGProps } from 'react';
import CapeIcon from '#/assets/svg/cape.svg';
import PantsIcon from '#/assets/svg/pants.svg';

// 꾸미기 화면의 탭 순서. 슬롯 탭은 카탈로그에서 그 슬롯의 아이템을 보여준다.
export const BOMI_CATEGORIES = [
  'HAIR',
  'FACE',
  'TOP',
  'BOTTOM',
  'SHOES',
  'HEAD',
  'NECK',
  'BACK',
  'POSE',
] as const;

// 하단 탭과 같은 선 아이콘. lucide에 없는 바지·망토는 같은 선 스타일로 직접 그린 SVG를 쓴다.
export const BOMI_CATEGORY_ICONS: Record<
  (typeof BOMI_CATEGORIES)[number],
  ComponentType<SVGProps<SVGSVGElement>>
> = {
  HAIR: Scissors,
  FACE: Smile,
  TOP: Shirt,
  BOTTOM: PantsIcon,
  SHOES: Footprints,
  HEAD: Crown,
  NECK: Medal,
  BACK: CapeIcon,
  POSE: PersonStanding,
};

// 착용하지 않을 수 있는 슬롯. 목록 맨 앞에 "없음"을 둔다.
export const BOMI_OPTIONAL_SLOTS: BomiSlot[] = ['HEAD', 'NECK', 'BACK'];

// 얼굴 쪽 아이템은 얼굴을 크게 자른 썸네일이 더 잘 보인다
export const BOMI_FACE_THUMBNAIL_SLOTS: BomiSlot[] = ['HAIR', 'FACE', 'HEAD'];

export const BOMI_POSES: BomiPose[] = ['STANDING', 'BOMBOM'];

// 카탈로그의 slot 값과 착용 정보(items)의 key를 잇는다
export const BOMI_SLOT_KEYS: Record<BomiSlot, keyof BomiItemIds> = {
  HAIR: 'hair',
  FACE: 'face',
  TOP: 'top',
  BOTTOM: 'bottom',
  SHOES: 'shoes',
  HEAD: 'head',
  NECK: 'neck',
  BACK: 'back',
};
