// 북마크·메모·가이드 보관함
export const KO_ARCHIVE = {
  bookmark: {
    title: '북마크 보관함',
    total: '총 {{count}}개의 북마크',
    empty: '북마크한 뉴스레터가 없어요',
  },
  memo: {
    summary: '아티클 {{articles}}개 · 메모 {{notes}}개',
    title: '메모 보관함',
    total: '총 {{count}}개의 메모',
    empty: '메모한 뉴스레터가 없어요',
  },
  guide: {
    title: '가이드 메일 보관함',
  },
} as const;
