// 공지사항 목록·상세. 공지 제목·본문은 서버가 언어별로 준다
export const KO_NOTICE = {
  title: '공지사항',
  backToList: '목록으로',
  loadFailed: '공지사항을 불러오지 못했어요',
  retry: '다시 시도',
  emptyCategory: '이 카테고리의 공지가 아직 없어요',
  emptyTitle: '아직 등록된 공지사항이 없어요',
  emptyLead: '새 소식이 생기면 여기에서 알려 드릴게요.',
  categoryGroup: '공지 카테고리',
  all: '전체',
  // 서버 categoryName은 한국어 라벨이라 화면에 보일 이름만 바꾼다
  categories: {
    공지: '공지',
    업데이트: '업데이트',
    이벤트: '이벤트',
    점검: '점검',
  },
  newNotice: '새 공지',
  neighbors: '다른 공지',
  next: '다음 글',
  prev: '이전 글',
} as const;
