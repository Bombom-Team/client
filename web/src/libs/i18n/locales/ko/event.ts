// 회원가입 500명 돌파 기념 커피 쿠폰 이벤트. <highlight>는 강조 요소로 렌더링한다
export const KO_EVENT = {
  landingHero: {
    badge: '회원가입 500명 돌파',
    title: '봄봄이\n커피 쏜다!',
    cta: '지금 확인하기',
  },
  hero: {
    badge: '봄봄 회원가입 500명 돌파 기념 EVENT',
    titleLine1: '봄봄 유저',
    titleLine2: '선착순 70명에게 쏩니다!',
    winRate: '선착순 100% 당첨',
    targetLabel: '참여대상',
    target: '봄봄 회원가입 유저',
    scheduleLabel: '일정',
    schedule: '2월 23일(월) 오후 2시 70명',
    announceLabel: '당첨자 발표',
    announce: '당첨 즉시 지급',
    apply: '선착순 경품 받기',
    loginAndApply: '로그인하고 선착순 경품 받기',
  },
  guide: {
    title: '응모 방법',
    step1: '<highlight>[로그인]</highlight> 버튼을 눌러 회원가입 하러 가기',
    login: '로그인',
    step2: '<highlight>[간편한 소셜 로그인으로]</highlight> 회원가입 하기',
    step3:
      '가입완료!\n이벤트 페이지 상단의 <highlight>[선착순 경품받기]</highlight>\n버튼을 눌러 응모하면 끝!\n',
    startNotice: '* 선착순 응모는 2월 23일 오후 2시에 시작돼요.',
    apply: '선착순 경품 받기',
  },
  prize: {
    label: '선착순 70명!',
    title: '이벤트 경품',
    name: '메가커피 아메리카노(ICE)',
  },
  share: {
    title: '이벤트 소문내기!',
    description: '공유할수록 당첨 확률이 올라가요! 🚀',
    count: '총 10명!',
    prizeAlt: '메가커피 아메리카노',
    prizeNameLine1: '메가커피',
    prizeNameLine2: '아메리카노(ICE)',
    step1: 'SNS, 블로그, 카페 등 어디든 이벤트를 공유해 주세요!',
    step2: '작성한 게시글의 <highlight>URL</highlight>을 복사해 주세요.',
    step3: '아래 버튼을 눌러 2/23 오후 1시까지 구글 폼에 제출하면 완료!',
    tip: '공유 URL 개수가 많을 수록 당첨 확률이 올라가요!',
    submit: '공유 URL 인증하기',
    privateExcluded:
      '* 비공개 계정이나 삭제된 게시글은 당첨에서 제외될 수 있습니다.',
    deadline: '* 공유 이벤트 폼 제출 마감은 2026.02.23 13:00 입니다.',
  },
  footer: {
    title: '꼭 확인하세요',
    notices: {
      target:
        '본 이벤트는 기존 회원을 포함하여 봄봄에 회원가입한 고객을 대상으로 합니다.',
      socialLogin:
        '봄봄에서 지원하는 간편 로그인으로 가입한 모든 회원이 참여 가능합니다.',
      instant: '응모 즉시 당첨 결과가 발표되며, 쿠폰이 발급됩니다.',
      oncePerRound:
        '경품은 선착순으로 지급되며, 회차당 1인 1회만 수령 가능합니다.',
      fraud: '부정 참여 시 당첨이 취소될 수 있습니다.',
      fallback:
        '봄봄의 사정에 따라 1회차 이벤트를 진행할 수 없는 경우, 2회차(23일)에 모든 선착순 경품을 한 번에 지급할 수 있습니다.',
      shareDraw:
        '공유 이벤트는 선착순 순서와 무관하게 당첨자 추첨 후 안내 예정입니다.',
    },
  },
  notification: {
    loading: '로딩 중...',
    enabled: '🔔 알림 설정 완료',
    installApp: '🔔 앱 설치하고 알림 받기',
    subscribe: '🔔 이벤트 알림 받기',
    loginAndSubscribe: '🔔 로그인하고 알림 받기',
  },
  close: '닫기',
  loadingModal: {
    title: '접속 중',
    description: '잠시만 기다려주세요.',
  },
  notice: {
    notStarted: '이벤트 기간이 아니에요.',
    ended: '이벤트가 종료되었어요.',
    unavailable: '이벤트를 신청할 수 없습니다.',
    seeEventPage: '자세한 내용은 이벤트 페이지를 참고해주세요.',
    startsAt: '<highlight>2월 23일 오후 2시</highlight>에 이벤트가 시작돼요!',
  },
  closeWarning: {
    title: '이미지를 저장하셨나요?',
    description: '이벤트가 종료되면 추후 선물함에서 확인할 수 있지만,',
    recommend: '이미지 다운로드를 권장해요.',
    saveAndClose: '💾 이미지 저장 후 닫기',
    close: '그냥 닫기',
  },
  queue: {
    issued: {
      message: '쿠폰이 성공적으로 발급되었습니다! 🎉',
      couponAlt: '선착순 경품 쿠폰',
      issuedAt: '{{date}} 발급',
      save: '💾 이미지로 저장하기',
      fileName: '봄봄_이벤트 당첨_쿠폰.png',
    },
    ready: {
      message: '인증 후 지금 바로 쿠폰을 발급받으세요!',
      expired: '인증 시간이 만료되었어요.',
      expiresIn:
        '⏰ 이 창은 <highlight>{{seconds}}</highlight>초 후에 만료됩니다.',
      leaving: '대기열에서 곧 나가져요. 참여를 원하시면 다시 신청해주세요.',
      passBeforeExpiry: '만료 전에 인증을 통과해주세요!',
    },
    soldOut: {
      title: '이벤트 마감',
      description:
        '아쉽지만 이번 이벤트의 쿠폰이 모두 소진되었어요. 😢\n다음 이벤트를 기대해주세요!',
      caution: '※ 다음 이벤트 일정은 이벤트 페이지에서 확인해주세요.',
    },
    unregistered: {
      title: '대기열 미등록',
      description: '선착순 경품 받기를 클릭하여 대기열에 등록해주세요.',
      caution:
        '※ 대기 중에 발생하는 인증 요구를 시간 내에 완료하지 못한 경우 인증이 만료되어 이 창이 뜰 수 있습니다.\n경품 받기 버튼을 클릭해서 다시 대기열에 등록해주세요.',
    },
    waiting: {
      title: '접속 대기',
      ahead: '내 앞에 <highlight>{{count}}명</highlight>이 대기 중이에요.',
      soon: '잠시후 자동으로 접속돼요.',
      inOrder: '대기 순서에 따라 자동으로 접속돼요.',
      resetCaution:
        '※ 이 창을 닫거나 새로고침 또는 뒤로가기를 누를 경우 대기 시간이 초기화돼요.',
      soldOutCaution:
        '※ 접속 대기 중에 쿠폰이 모두 소진되면 이벤트가 조기 마감될 수 있어요.',
    },
  },
  toast: {
    cancelFailed: '대기열 취소에 실패했습니다. 다시 시도해주세요.',
    issued: '쿠폰이 발급되었습니다!',
    issueFailed: '쿠폰 발급에 실패했습니다. 다시 시도해주세요.',
    captchaFailed: 'CAPTCHA 인증에 실패했습니다. 다시 시도해주세요.',
  },
} as const;
