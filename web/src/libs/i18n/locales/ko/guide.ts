// 봄봄 사용 가이드 메일. <strong>, <br/>은 Trans가 그대로 렌더링한다
export const KO_GUIDE = {
  tag: '봄봄 사용 가이드',
  warning: '⚠️ 주의사항',
  newsletterName: '봄봄',
  category: '가이드',
  subscribe: {
    title: '[봄봄 가이드] 뉴스레터 구독하기',
    summary:
      '뉴스레터 추천에서 관심 카테고리 선택, 구독 페이지 접속, 봄봄 메일 붙여넣기까지 단계별 구독 방법을 안내합니다.',
    headerTitle: '뉴스레터 구독하기',
    headerDescription:
      '관심 뉴스레터를 선택하고 구독해서 <strong>봄봄</strong>에서 받아보세요.',
    browseTitle: '🔍 뉴스레터 둘러보기',
    browseText:
      '상단 네비게이션에서 <strong>「뉴스레터 추천」</strong> 페이지로 이동해보세요.<br/>관심 카테고리를 선택하고 발행 사이트 리스트를 확인할 수 있어요.<br/>원하는 사이트를 클릭해서 상세 소개를 확인해보세요.',
    browseWarning: '각 뉴스레터의 발행 요일을 꼭 확인해주세요.',
    pageTitle: '📧 구독 페이지 접속하기',
    pageText:
      '원하는 뉴스레터에서 <strong>「구독하기」</strong> 버튼을 눌러 구독 페이지로 이동해보세요.',
    imageAlt: '뉴스레터 구독 - {{step}}',
    pageWarning: '버튼을 누르면 봄봄 메일이 자동으로 복사돼요.',
    pasteTitle: '📝 봄봄 메일 붙여넣기',
    pasteText:
      '구독 페이지의 이메일 입력 칸에 복사된 봄봄 메일을 붙여넣기 해주세요.<br/>봄봄 계정으로 접속 중이라면 자동으로 붙여넣기가 가능해요.',
    doneTitle: '✅ 구독 완료',
    doneText: '🎉 축하해요! 이제 정기적으로 뉴스레터를 받아보실 수 있어요.',
    doneWarning:
      '일부 뉴스레터는 환영 메일을 따로 발송하지 않을 수 있어요.<br/>구독 후에는 <strong>「오늘의 뉴스레터」</strong>에서 도착한 아티클을 깔끔하게 확인할 수 있어요.',
    cta: '지금 구독하러 가기',
  },
  highlight: {
    title: '[봄봄 가이드] 하이라이트 & 메모 사용법',
    summary:
      '텍스트 드래그로 하이라이트 만들기, 메모 추가하기, 좌측 바로가기에서 하이라이트 & 메모 모아보기까지 능동적 학습 방법을 안내합니다.',
    headerTitle: '하이라이트 & 메모 사용법',
    intro:
      '읽기 중 중요한 구절을 <strong>하이라이트</strong>하고 <strong>개인 메모</strong>를 남겨서 지식을 체계적으로 정리해보세요.',
    overviewTitle: '🎯 중요한 문장만 쏙! 하이라이트 & 메모',
    createTitle: '🖍️ 하이라이트 만들기',
    createText:
      '아티클에서 중요한 구절을 마우스로 드래그해서 선택하면 퀵 메뉴가 나타나요.<br/><strong>하이라이트</strong> 버튼을 클릭하면 선택한 텍스트가 노란색으로 강조 표시돼요.',
    createDone: '<strong>완료!</strong> 이제 중요한 구절이 하이라이트되었어요.',
    memoTitle: '📝 메모 추가하기',
    memoText:
      '텍스트를 선택한 후 퀵 메뉴에서 <strong>메모</strong> 버튼을 클릭하면 메모 입력창이 나타나요.<br/>해당 구절에 대한 생각, 질문, 아이디어를 자유롭게 작성해보세요.',
    collectTitle: '📚 내 하이라이트 & 메모 모아보기',
    collectPath:
      '<strong>경로</strong>: 좌측 바로가기에서 한 번에 확인할 수 있어요.',
    collectHighlight:
      '<strong>🖍️ 하이라이트</strong>: 중요 구절만 모아본 목록을 확인할 수 있어요',
    collectMemo:
      '<strong>📝 메모</strong>: 내가 남긴 메모가 포함된 하이라이트 목록을 볼 수 있어요',
    tipTitle: '🎓 학습 효과 UP!',
    tipText:
      '하이라이트와 메모를 활용하면 단순 읽기를 넘어 <strong>능동적 학습</strong>이 가능해요.<br/>나만의 지식 아카이브를 만들어서 언제든 다시 찾아볼 수 있어요!',
  },
} as const;
