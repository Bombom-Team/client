export const BOMI_NOT_FOUND_MESSAGE = '아이템을 찾을 수 없어요.';

// 서버 400 응답에는 규칙별 이유가 없어 API마다 정한 안내를 보여 준다
export const BOMI_BAD_REQUEST_MESSAGES = {
  uploadImages: '이미지 형식이나 크기가 맞지 않아요(900×1230 AVIF, 1MB 이하).',
  createItem:
    '저장하지 못했어요. 입력값을 확인하고, 이미지를 올린 지 오래됐다면 다시 올려 주세요.',
  rename: '이름은 앞뒤 공백을 빼고 1~50자여야 해요.',
  visibility: '디폴트 착용 아이템과 맨몸은 비공개로 바꿀 수 없어요.',
  order: '목록이 바뀌었어요. 새로고침 후 다시 시도해 주세요.',
  deleteItem: '디폴트 착용 아이템과 맨몸은 삭제할 수 없어요.',
  basic: '디폴트 착용 아이템과 맨몸은 특별 아이템으로 바꿀 수 없어요.',
};
