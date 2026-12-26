import { http, HttpResponse } from 'msw';
import { ENV } from '../../apis/env';
import type {
  BomiItem,
  BomiItemImage,
  BomiLook,
  GetMyBomiResponse,
} from '@/apis/bomi/bomi.api';

const baseURL = ENV.baseUrl;

// 서버 seed가 가리키는 공개 S3 이미지
const ITEM_IMAGE_BASE_URL =
  'https://bombom-bomi.s3.ap-northeast-2.amazonaws.com/items';
const itemImage = (fileName: string) =>
  `${ITEM_IMAGE_BASE_URL}/${fileName}.avif`;

// 서버 seed와 같은 아이템 구성
const createImages = (
  zIndex: number,
  standing: string,
  bombom = standing,
  role: BomiItemImage['role'] = 'BASE',
): BomiItemImage[] => [
  { pose: 'STANDING', role, imageUrl: standing, zIndex },
  { pose: 'BOMBOM', role, imageUrl: bombom, zIndex },
];

const BOMI_ITEMS: BomiItem[] = [
  {
    id: 1,
    name: '여자 기본 헤어',
    slot: 'HAIR',
    isBasic: true,
    isDefault: true,
    images: createImages(50, itemImage('hair-basic-female')),
  },
  {
    id: 2,
    name: '남자 기본 헤어',
    slot: 'HAIR',
    isBasic: true,
    isDefault: false,
    images: createImages(50, itemImage('hair-basic-male')),
  },
  {
    id: 3,
    name: '기본 미소',
    slot: 'FACE',
    isBasic: true,
    isDefault: true,
    images: [
      ...createImages(60, itemImage('face-smile')),
      ...createImages(
        61,
        itemImage('face-smile-blink'),
        itemImage('face-smile-blink'),
        'BLINK',
      ),
    ],
  },
  {
    id: 4,
    name: '윙크',
    slot: 'FACE',
    isBasic: true,
    isDefault: false,
    images: createImages(60, itemImage('face-wink')),
  },
  {
    id: 5,
    name: '기본 연두 스웨터',
    slot: 'TOP',
    isBasic: true,
    isDefault: true,
    images: [
      ...createImages(30, itemImage('top-basic-sweater')),
      ...createImages(
        40,
        itemImage('top-basic-sweater-sleeve-standing'),
        itemImage('top-basic-sweater-sleeve-bombom'),
      ),
    ],
  },
  {
    id: 6,
    name: '기본 브라운 팬츠',
    slot: 'BOTTOM',
    isBasic: true,
    isDefault: true,
    images: createImages(20, itemImage('bottom-basic-pants')),
  },
  {
    id: 7,
    name: '기본 브라운 구두',
    slot: 'SHOES',
    isBasic: true,
    isDefault: true,
    images: createImages(10, itemImage('shoes-basic')),
  },
  {
    id: 8,
    name: 'VIP 머리띠',
    slot: 'HEAD',
    isBasic: false,
    isDefault: false,
    images: createImages(80, itemImage('accessory-headband')),
  },
  {
    id: 9,
    name: '다독왕 메달',
    slot: 'NECK',
    isBasic: false,
    isDefault: false,
    images: createImages(70, itemImage('accessory-medal')),
  },
  {
    id: 10,
    name: '망토',
    slot: 'BACK',
    isBasic: false,
    isDefault: false,
    images: createImages(
      45,
      itemImage('accessory-cape-standing'),
      itemImage('accessory-cape-bombom'),
    ),
  },
];

// 메달과 망토를 부여받은 회원. VIP 머리띠는 잠금 표시 확인용으로 잠가 둔다.
let myBomi: GetMyBomiResponse = {
  pose: 'STANDING',
  items: {
    hair: 1,
    face: 3,
    top: 5,
    bottom: 6,
    shoes: 7,
    head: null,
    neck: null,
    back: null,
  },
  ownedItemIds: [9, 10],
};

export const bomiHandlers = [
  http.get(`${baseURL}/bomi/items`, () => {
    return HttpResponse.json(BOMI_ITEMS);
  }),

  http.get(`${baseURL}/members/me/bomi`, () => {
    return HttpResponse.json(myBomi);
  }),

  http.put(`${baseURL}/members/me/bomi`, async ({ request }) => {
    const look = (await request.json()) as BomiLook;
    myBomi = { ...myBomi, ...look };
    return new HttpResponse(null, { status: 200 });
  }),
];
