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
const createImage = (
  zIndex: number,
  fileName: string,
  role: BomiItemImage['role'] = 'BASE',
): BomiItemImage => ({
  pose: 'STANDING',
  role,
  imageUrl: itemImage(fileName),
  zIndex,
});

const BOMI_ITEMS: BomiItem[] = [
  {
    id: 1,
    name: '남자 기본 헤어 1',
    slot: 'HAIR',
    isBasic: true,
    isDefault: false,
    images: [createImage(50, 'hair-basic-male-1-v2')],
  },
  {
    id: 2,
    name: '남자 기본 헤어 2',
    slot: 'HAIR',
    isBasic: true,
    isDefault: false,
    images: [createImage(50, 'hair-basic-male-2-v2')],
  },
  {
    id: 3,
    name: '기본 미소',
    slot: 'FACE',
    isBasic: true,
    isDefault: true,
    images: [
      createImage(60, 'face-smile'),
      createImage(61, 'face-smile-blink', 'BLINK'),
    ],
  },
  {
    id: 4,
    name: '윙크',
    slot: 'FACE',
    isBasic: true,
    isDefault: false,
    images: [createImage(60, 'face-wink')],
  },
  {
    id: 5,
    name: '기본 연두 스웨터',
    slot: 'TOP',
    isBasic: true,
    isDefault: true,
    images: [
      createImage(30, 'top-basic-sweater-v2'),
      createImage(40, 'top-basic-sweater-sleeve-standing-v2'),
    ],
  },
  {
    id: 6,
    name: '기본 브라운 팬츠',
    slot: 'BOTTOM',
    isBasic: true,
    isDefault: true,
    images: [createImage(20, 'bottom-basic-pants-v2')],
  },
  {
    id: 7,
    name: '기본 브라운 구두',
    slot: 'SHOES',
    isBasic: true,
    isDefault: true,
    images: [createImage(10, 'shoes-basic-v2')],
  },
  {
    id: 8,
    name: 'VIP 머리띠',
    slot: 'HEAD',
    isBasic: false,
    isDefault: false,
    images: [createImage(80, 'accessory-headband')],
  },
  {
    id: 9,
    name: '다독왕 메달',
    slot: 'NECK',
    isBasic: false,
    isDefault: false,
    images: [createImage(70, 'accessory-medal')],
  },
  {
    id: 10,
    name: '망토',
    slot: 'BACK',
    isBasic: false,
    isDefault: false,
    images: [createImage(45, 'accessory-cape-standing')],
  },
  {
    id: 11,
    name: '여자 기본 헤어 1',
    slot: 'HAIR',
    isBasic: true,
    isDefault: true,
    images: [createImage(50, 'hair-basic-female-1-v2')],
  },
  {
    id: 12,
    name: '여자 기본 헤어 2',
    slot: 'HAIR',
    isBasic: true,
    isDefault: false,
    // 긴머리는 몸 뒤로 넘어가는 뒷머리를 옷보다 아래(5)에 따로 둔다
    images: [
      createImage(50, 'hair-basic-female-2-v3'),
      createImage(5, 'hair-basic-female-2-back'),
    ],
  },
  {
    id: 13,
    name: '기본 맨몸',
    slot: 'BODY',
    isBasic: true,
    isDefault: true,
    // 얼굴·손이 있는 맨몸. 헤어·옷은 천과 소품만 그려 이 위에 겹친다.
    images: [createImage(7, 'body-base')],
  },
  {
    id: 14,
    name: '줄무늬 티',
    slot: 'TOP',
    isBasic: true,
    isDefault: false,
    images: [
      createImage(30, 'top-green-stripe'),
      createImage(40, 'top-green-stripe-sleeve'),
    ],
  },
  {
    id: 15,
    name: '후드티',
    slot: 'TOP',
    isBasic: true,
    isDefault: false,
    images: [
      createImage(30, 'top-orange-hoodie'),
      createImage(40, 'top-orange-hoodie-sleeve'),
    ],
  },
  {
    id: 16,
    name: '하프집업',
    slot: 'TOP',
    isBasic: true,
    isDefault: false,
    images: [
      createImage(30, 'top-half-zip-knit'),
      createImage(40, 'top-half-zip-knit-sleeve'),
    ],
  },
  {
    id: 17,
    name: '베이지 반바지',
    slot: 'BOTTOM',
    isBasic: true,
    isDefault: false,
    images: [createImage(20, 'bottom-beige-shorts')],
  },
  {
    id: 18,
    name: '청바지',
    slot: 'BOTTOM',
    isBasic: true,
    isDefault: false,
    images: [createImage(20, 'bottom-rollup-jeans')],
  },
  {
    id: 19,
    name: '조거팬츠',
    slot: 'BOTTOM',
    isBasic: true,
    isDefault: false,
    images: [createImage(20, 'bottom-jogger-pants')],
  },
  {
    id: 20,
    name: '초록 운동화',
    slot: 'SHOES',
    isBasic: true,
    isDefault: false,
    images: [createImage(10, 'shoes-green-sneakers')],
  },
];

// 메달과 망토를 부여받은 회원. VIP 머리띠는 잠금 표시 확인용으로 잠가 둔다.
let myBomi: GetMyBomiResponse = {
  pose: 'STANDING',
  items: {
    hair: 11,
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
