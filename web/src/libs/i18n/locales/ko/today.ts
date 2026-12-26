export const KO_TODAY = {
  empty: '오늘 온 뉴스레터가 없어요',
  emptyLead: '새 글이 도착하면 여기에서 볼 수 있어요.',
  unreadList: '새로운 뉴스레터 ({{count}}개)',
  readList: '읽은 뉴스레터 ({{count}}개)',
  emptyCard: {
    recommendLink: '추천 뉴스레터 보기',
    storageLink: '뉴스레터 보러 가기',
  },
  card: {
    readTime: '{{minutes}}분',
    thumbnailAlt: '아티클 썸네일',
    read: '읽음',
  },
  bookmark: {
    error: '북마크를 반영하지 못했어요. 다시 시도해 주세요.',
    add: '북마크 추가',
    remove: '북마크 해제',
  },
  streak: {
    dayCount_one: '{{count}}일',
    dayCount_other: '{{count}}일',
    summary:
      '연속 {{days}}일째 읽는 중. 보호막 {{shields}}개 남음. {{dayStatuses}}',
    dayStatus: '{{weekday}} {{status}}',
    activityLink: '{{summary}}. 내 읽기 활동 보기',
    status: {
      READ: '읽음',
      PENDING: '아직 안 읽음',
      BEFORE_JOIN: '가입 전',
      SHIELD: '보호막 사용',
      REST: '쉬는 날',
      NO_ARTICLE: '뉴스레터가 오지 않은 날',
      MISSED: '안 읽음',
      FUTURE: '아직 오지 않은 날',
      UNKNOWN: '기록 없음',
    },
  },
} as const;
