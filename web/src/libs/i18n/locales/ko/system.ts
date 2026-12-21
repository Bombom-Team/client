// 404·점검 화면
export const KO_SYSTEM = {
  notFound: {
    title: '페이지를 찾을 수 없어요',
    description: '요청하신 페이지가 사라졌거나',
    descriptionDetail: '주소가 잘못 입력되었어요.',
    goHome: '홈으로 돌아가기',
  },
  maintenance: {
    imageAlt: '점검 중 이미지',
    title: '서비스 점검 중입니다',
    description: '더 나은 서비스 제공을 위해 시스템을 점검하고 있습니다.',
    descriptionDetail: '잠시만 기다려 주시면 곧 정상 서비스로 돌아오겠습니다.',
    contact: '✉️ 이메일로 문의하기',
    contactHint: '긴급한 문의사항이 있으시면',
    contactHintDetail: '이메일로 연락해 주세요.',
  },
} as const;
