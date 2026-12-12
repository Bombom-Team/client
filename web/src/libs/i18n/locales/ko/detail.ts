export const KO_DETAIL = {
  readTime: '{{minutes}}분',
  shareMessage:
    '이 뉴스레터가 유용했다면 동료들과 공유해주세요. 피드백이나 제안사항이 있으시면 언제든 연락 주시기 바랍니다.',
  actions: {
    readComplete: '아티클 읽기 완료',
    fontSize: '글자 크기 조절',
    bookmark: '북마크',
    scrollTop: '맨 위로',
  },
  fontSize: {
    title: '글자 크기',
    close: '글자 크기 조절 닫기',
    sampleLetter: '가',
    optionLabel: '{{label}} {{percentage}}퍼센트',
    options: {
      small: '작게',
      normal: '보통',
      large: '크게',
      extraLarge: '아주 크게',
      largest: '가장 크게',
    },
  },
  todayUnread: {
    title: '오늘 읽지 않은 다른 아티클',
    emptyTitle: '축하합니다! 오늘 모든 뉴스레터를 읽으셨네요!',
    emptyLead: '새로운 지식으로 가득한 하루를 보내셨습니다.',
    emptySupport: '내일도 봄봄과 함께해요!',
  },
  memo: {
    deleted: '(삭제됨)',
    empty: '메모가 없습니다.',
    placeholder: '메모를 입력해주세요',
    panelTitle: '읽기 노트',
    panelCount_one: '{{count}}개의 메모',
    panelCount_other: '{{count}}개의 메모',
    expand: '읽기 노트 펼치기',
    collapse: '읽기 노트 접기',
    close: '읽기 노트 닫기',
    panelEmptyTitle: '아직 메모가 없어요',
    panelEmptyDescription: '중요한 내용을 메모로 기록해보세요',
  },
  highlight: {
    unavailable:
      '형광펜을 칠할 수 없는 영역이에요. 본문 글자를 다시 선택해주세요.',
    saveFailed: '형광펜을 저장하지 못했어요. 잠시 후 다시 시도해주세요.',
    removeFailed: '형광펜을 지우지 못했어요. 잠시 후 다시 시도해주세요.',
  },
  readTooFast: '너무 빠르게 읽으면 읽기 활동에 반영되지 않아요',
} as const;
