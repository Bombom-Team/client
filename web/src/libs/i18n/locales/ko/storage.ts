export const KO_STORAGE = {
  title: '뉴스레터 보관함',
  tabs: {
    label: '보관함 탭',
    today: '투데이',
    all: '전체',
  },
  empty: '보관된 뉴스레터가 없어요',
  emptyLead: '마음에 드는 뉴스레터를 구독하고 하나씩 모아 보세요.',
  loading: '로딩 중...',
  warning: {
    lowCapacity: '보관함 용량이 얼마 남지 않았어요.',
    autoDelete: '500개 초과 시 오래된 컨텐츠가 자동으로 삭제돼요.',
  },
  announce: {
    dontShowAgain: '다시 보지 않기',
    close: '공지 닫기',
  },
  search: {
    placeholder: '뉴스레터 제목으로 검색하세요...',
    emptyTitle: '검색 결과가 없어요',
    emptyLead: '검색어나 필터를 바꿔서 다시 찾아보세요.',
    tooShort: '두 글자 이상 입력해 주세요',
    tooShortLead: '검색어가 길수록 원하는 글을 더 정확하게 찾을 수 있어요.',
  },
  controls: {
    unreadOnly: '읽음 제외',
    sortNewest: '최신순',
    sortOldest: '오래된순',
    sortLabel: '정렬: {{value}}',
    selectDelete: '글 삭제',
    selectedCount: '{{count}}개 선택됨',
  },
  selection: {
    title: '삭제할 글 선택',
    close: '글 선택 닫기',
    selectAll: '모두 선택',
    searchFilter: '"{{keyword}}" 검색',
    selectAllError: '글을 모두 선택하지 못했어요. 다시 시도해주세요.',
    delete: '삭제',
    deleteCount: '{{count}}개 삭제',
    deleted: '글 {{count}}개를 삭제했어요',
    deleteError: '글을 삭제하지 못했어요. 다시 시도해주세요.',
  },
  deleteModal: {
    title: '선택한 글을 삭제할까요?',
    bookmarkWarning: '선택한 글 중 북마크한 글이 포함되어 있어요.',
    descriptionWithBookmark:
      '삭제하면 복구할 수 없고, 북마크도 함께 사라져요. \n 정말 삭제할까요?',
    description: '삭제한 글은 복구할 수 없어요. \n 정말 삭제할까요?',
    delete: '삭제',
    cancel: '취소',
  },
  filter: {
    title: '뉴스레터',
    all: '전체',
    allNewsletters: '뉴스레터 전체',
    searchPlaceholder: '뉴스레터 이름 검색',
  },
  quickMenu: {
    title: '바로 가기',
    bookmark: '북마크',
    memo: '메모',
    guide: '가이드',
  },
  usage: {
    title: '보관함 사용량',
    openLabel: '보관함 사용량 {{max}}개 중 {{current}}개, 안내 보기',
    caption: '보관함 사용량 {{current}} / {{max}}',
    helpLabel: '보관함 사용량 안내',
    guideTitle: '보관함 사용량이란?',
    autoDelete:
      '아티클이 {{max}}개를 넘으면, 매일 새벽 3시에 오래된 아티클부터 자동으로 삭제돼요.',
    keepReceiving: '{{max}}개가 넘어도 새 뉴스레터는 빠짐없이 받아요.',
    bookmarkExcluded:
      '북마크한 아티클은 {{max}}개에 포함되지 않고, 삭제되지도 않아요.',
    deletedGone: '삭제된 아티클은 다시 볼 수 없어요.',
  },
} as const;
