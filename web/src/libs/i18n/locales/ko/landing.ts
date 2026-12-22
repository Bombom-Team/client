// 서비스 소개 랜딩
export const KO_LANDING = {
  goToService: '서비스 이동',
  hero: {
    badge: '뉴스레터 종합 플랫폼',
    titleLine1: '모든 뉴스레터를',
    titleHighlight: '한곳에 모아보세요',
    descriptionLine1:
      '메일함에 흩어져 있던 뉴스레터들을 한곳에 모아 쉽게 읽고,',
    descriptionLine2: '소중한 정보를 더 이상 놓치지 마세요.',
    scroll: '스크롤하여 더 알아보기',
  },
  painPoint: {
    title: '왜 봄봄일까요?',
    subtitleLine1: '복잡한 메일함 속에서 놓쳐버리는 가치 있는 글들',
    subtitleLine2: '꼭 읽고 싶은 뉴스레터조차 흘려보내는 우리의 바쁜 일상',
    points: {
      hardToFind: '메일함에 섞여있어서 찾기가 불편해요',
      notReading: '뉴스레터를 구독해놔도 자꾸 안 읽게 돼요',
      pilingUp: '읽고는 싶은데 한번 쌓이니까 계속 쌓아두게 돼요',
    },
    lead: '메일함에 이렇게 뉴스레터가 쌓여만 있지는 않으신가요?',
    support: '이제는 봄봄에서 한 번에 관리해요',
  },
  features: {
    discover: {
      title: '취향에 맞는 뉴스레터를 찾아드려요',
      line1: '다양한 카테고리에서 원하는 콘텐츠를 발견하고,',
      line2: '새로운 주제의 뉴스레터도 탐색해보세요.',
      imageAlt: '뉴스레터 추천',
      categoryAlt: '뉴스레터 카테고리',
    },
    archive: {
      title: '쌓인 뉴스레터는 걱정하지 마세요',
      line1: '오늘 도착한 뉴스레터만 모아 보고,',
      line2: '지난 뉴스레터를 안전하게 보관해요.',
      line3: '스팸함에 묻히지 않도록, 빠짐없이 모아드려요.',
      imageAlt: '오늘의 뉴스레터',
      navAlt: '네비게이션 바',
    },
    note: {
      title: '중요한 내용은 바로 기록하세요',
      line1: '읽다가 중요한 부분을 하이라이트로 표시하고,',
      line2: '떠오르는 생각과 아이디어를 메모로 남겨보세요.',
      imageAlt: '하이라이트 & 메모',
    },
    notification: {
      title: '꼭 읽어야 할 소식을 놓치지 마세요',
      line1: '중요한 뉴스레터가 도착하면 즉시 알림을 받아보세요.',
      line2: '바쁜 일상에서 관심 있는 소식을 빠르게 확인하고,',
      line3: '읽고 싶은 타이밍을 놓치지 않도록 알려드려요.',
      imageAlt: '뉴스레터 알림',
    },
  },
  popular: {
    title: '인기 뉴스레터',
    description: '봄봄과 함께 하고 있는 다양한 분야의 뉴스레터들',
    viewAll: '모든 뉴스레터 보기 →',
    categories: {
      trend: '트렌드/라이프',
      business: '비즈/재테크',
      tech: 'IT/테크',
    },
    names: {
      newneek: '뉴닉',
      careet: '캐릿',
      kkatalog: '까탈로그',
      geeknews: '긱뉴스',
    },
    newsletters: {
      newneek: '세상이 궁금해? 쉽고 재밌는 지식 플랫폼, 뉴닉!',
      dailybyte: '하루 10분, 경제를 읽는 가장 쉬운 방법',
      careet:
        'Z세대를 위한 트렌드 브리핑 뉴스레터. MZ세대가 주목하는 라이프스타일과 콘텐츠를 소개합니다.',
      kkatalog:
        '어떤 제품이 새로 나왔는지, 어떤 물건을 사면 행복해지는지. 에디터들이 까탈스럽게 골라 메일로 배달해드립니다. 디에디트 채널에 업로드 되는 영상과 리뷰, 신제품 소식을 한 번에 감상하세요.',
      geeknews: '매주 월요일 아침, 지난 일주일 간의 긱뉴스',
    },
  },
  appDownload: {
    title: '언제 어디서나 이어지는 인사이트',
    descriptionLine1: 'PC는 물론, 모바일 앱에서도',
    descriptionLine2: '언제 어디서나 뉴스레터를 편하게 읽어보세요.',
    appStore: 'App Store 설치',
    googlePlay: 'Google Play 설치',
  },
  cta: {
    title: '필요한 정보만 깔끔하게',
    description:
      '흩어진 메일은 정리하고 중요한 뉴스레터에 집중해, 매일 조금씩 성장해보세요.',
    start: '지금 시작하기',
  },
} as const;
