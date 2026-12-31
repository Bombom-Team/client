// 블로그 화면. 글 제목·본문은 서버 데이터라 번역하지 않는다
export const KO_BLOG = {
  title: '블로그',
  footerLogo: '봄봄 Blog',
  footerDescription: '읽고 남기고 쌓는 뉴스레터 리딩 플랫폼',
  featuredLabel: '추천 블로그 포스트: {{title}}',
  postLabel: '블로그 포스트: {{title}}',
  noThumbnail: '이미지 없음',
  featured: '이 주의 콘텐츠',
  readingTime: '{{minutes}}분',
  scrollTop: '페이지 최상단 이동',
  share: '공유하기',
  sharePost: '글 공유하기',
  linkCopied: '공유 링크가 복사되었습니다.',
  linkCopyFailed: '링크 복사에 문제가 발생했습니다. 다시 시도해주세요.',
  backToList: '← 목록으로 돌아가기',
} as const;
