// 여러 화면에서 쓰는 공통 컴포넌트의 문구
export const KO_COMPONENTS = {
  appInstallPrompt: {
    logoAlt: '봄봄 로고',
    title: '앱에서는 1초만에!',
    subtitle: '간편하게 로그인하기',
    openApp: '편리한 앱으로 보기',
    stayOnWeb: '모바일 웹으로 볼래요',
  },
  carousel: {
    region: '배너 슬라이드',
    prev: '이전 슬라이드 이동',
    next: '다음 슬라이드 이동',
    slidePosition: '총 {{total}}개 중 {{current}}번째 슬라이드',
  },
  pagination: {
    prev: '이전 페이지',
    next: '다음 페이지',
  },
  search: {
    label: '검색',
  },
  imageInfoCard: {
    imageAlt: '{{title}} 뉴스레터 이미지',
  },
  pageError: {
    title: '문제가 발생했어요',
    description: '예상치 못한 오류가 발생했어요.',
    retryHint: '잠시 후 다시 시도해주세요.',
    refresh: '새로고침',
  },
  requireLogin: {
    title: '로그인이 필요해요',
    lead: '현재 페이지를 이용하시려면 먼저 로그인해 주세요',
    support: '봄봄에서 더 많은 특별한 기능들을 만나보실 수 있어요!',
    start: '봄봄 시작하기',
  },
  inquiry: {
    back: '뒤로 가기',
    close: '문의 창 닫기',
    home: '홈',
    chat: '채팅',
    chatUnread: '채팅 (읽지 않은 문의 있음)',
    unreadNotice: '문의 답변이 도착했어요!',
    closeNotice: '안내 닫기',
    greeting: '안녕하세요, 봄봄입니다.',
    greetingDetail: '궁금하거나 불편한 점을 남겨주세요.',
    start: '문의하기',
    faq: '자주 묻는 질문 보기',
    responseTime: '평일 10:00-18:00 운영, 보통 1영업일 안에 답변드려요',
  },
} as const;
