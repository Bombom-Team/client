const REFERENCE_BASE_URL =
  'https://bombom-bomi.s3.ap-northeast-2.amazonaws.com/items/';

export const BOMI_REFERENCE_IMAGES = [
  { label: '맨몸', fileName: 'body-base.avif' },
  { label: '기본 스웨터 몸통', fileName: 'top-basic-sweater-v2.avif' },
  {
    label: '기본 스웨터 소매',
    fileName: 'top-basic-sweater-sleeve-standing-v2.avif',
  },
  { label: '기본 바지', fileName: 'bottom-basic-pants-v2.avif' },
  { label: '기본 신발', fileName: 'shoes-basic-v2.avif' },
  { label: '기본 헤어', fileName: 'hair-basic-female-1-v2.avif' },
  { label: '기본 표정', fileName: 'face-smile.avif' },
  { label: '기본 표정 깜빡임', fileName: 'face-smile-blink.avif' },
].map(({ label, fileName }) => ({
  label,
  fileName,
  url: `${REFERENCE_BASE_URL}${fileName}`,
}));

export const BOMI_STRUCTURE_GUIDES = [
  '봄이는 900×1230 투명 레이어 이미지를 같은 좌표에 z-index가 낮은 것부터 겹쳐 그립니다.',
  '맨몸(z 7)이 항상 맨 아래에 깔립니다. 아이템 이미지에는 천과 소품만 그리고 피부·얼굴·손은 그리지 않습니다.',
  '포즈는 서 있기(STANDING) 하나입니다.',
  '필수 슬롯(헤어·표정·상의·하의·신발)은 항상 무언가를 입고, 선택 슬롯(머리·목·등)은 비워 둘 수 있습니다.',
  '프로필 사진은 중심 (450, 450), 반지름 375의 원으로 잘립니다. 머리 쪽 아이템이 이 원 안에서 어떻게 보이는지 확인해 주세요.',
];

export const BOMI_SLOT_LAYER_GUIDES = [
  '상의: 몸통과 소매 2장. 소매는 팔 위에 겹치도록 몸통보다 위(z 40)에 그립니다.',
  '헤어: 앞머리 1장(z 50). 긴머리처럼 몸 뒤로 넘어가는 머리는 뒷머리(z 5)를 따로 그립니다.',
  '표정: 기본 표정 1장(z 60). 눈 감은 깜빡임(z 61)은 선택이며 기본 표정 위에 잠깐씩 보입니다.',
  '하의·신발·머리·목·등: 1장.',
];

export const BOMI_UPLOAD_CHECKLIST = [
  '900×1230 크기인가요?',
  '배경이 투명한 PNG 또는 AVIF인가요?',
  '맨몸 이미지 위에 겹쳤을 때 위치가 정확히 맞나요?',
  '피부·얼굴·손 같은 몸이 들어가지 않았나요?',
  '가장자리에 흰 테두리(halo)나 그림자 잔상이 없나요?',
  '레이어를 슬롯 규칙대로 나눴나요? (상의 2장, 긴머리 2장, 깜빡임 별도)',
  '기본 아이템과 화풍·조명이 어울리나요?',
  '변환 후 1MB 이하인가요? (화면에서 자동으로 확인합니다)',
];
