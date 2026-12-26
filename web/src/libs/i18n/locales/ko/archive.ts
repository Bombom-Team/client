// 북마크·메모·가이드 보관함
export const KO_ARCHIVE = {
  bookmark: {
    title: '북마크 보관함',
    total: '총 {{count}}개의 북마크',
    empty: '북마크한 뉴스레터가 없어요',
    emptyLead: '다시 읽고 싶은 글을 북마크해 보세요.',
  },
  memo: {
    loadingMore: '남은 메모를 불러오는 중이에요.',
    partialFailure: '남은 메모를 불러오지 못했어요.',
    noLoadedResults: '지금까지 불러온 메모에는 검색 결과가 없어요.',
    reload: '메모를 다시 불러오기',
    previousArticle: '이전 아티클',
    nextArticle: '다음 아티클',
    refreshFailed:
      '최신 메모를 불러오지 못했어요. 이전 내용을 표시하고 있어요.',
    retry: '다시 시도',
    searchLabel: '아티클 제목, 메모, 하이라이트 검색',
    searchPlaceholder: '제목·메모·하이라이트 검색',
    list: '메모 목록',
    untitled: '제목 없음',
    newsletter: '뉴스레터',
    noResults: '검색 결과가 없어요.',
    deletedArticle: '삭제된 아티클',
    navigation: '아티클 이동',
    noteCount: '메모 {{count}}개',
    summary: '아티클 {{articles}}개 · 메모 {{notes}}개',
    title: '내 하이라이트 · 메모',
    total: '총 {{count}}개의 메모',
    empty: '메모한 뉴스레터가 없어요',
    emptyLead: '기억하고 싶은 문장에 메모를 남겨 보세요.',
  },
  guide: {
    title: '봄봄 가이드',
  },
} as const;
