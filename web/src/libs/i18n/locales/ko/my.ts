export const KO_MY = {
  title: '마이페이지',
  tabs: {
    profile: '내 정보',
    readingActivity: '읽기 활동',
    challenges: '나의 챌린지',
    newsletters: '구독 뉴스레터',
    rewards: '선물함',
    notification: '알림 설정',
  },
  profile: {
    nickname: '닉네임',
    nicknamePlaceholder: '2자 이상 10자 이하로 입력해주세요',
    email: '이메일',
    birthDate: '생년월일',
    birthDateRequired: '생년월일을 입력해주세요',
    gender: '성별',
    male: '남성',
    female: '여성',
    none: '선택 안 함',
    update: '변경',
    updated: '프로필 정보가 변경되었습니다.',
    updateFailed: '프로필 정보 변경에 실패했습니다.',
    withdraw: '회원 탈퇴',
    withdrawConfirm:
      '회원 탈퇴 시, 회원님의 모든 정보가 삭제됩니다. 정말 탈퇴하시겠습니까?',
    withdrawFailed: '회원탈퇴에 실패했습니다. 다시 시도해주세요.',
    privacyPolicy: '개인정보 처리방침',
  },
  subscriptions: {
    noticeLabel: '구독 뉴스레터 안내',
    notice:
      '첫 번째 뉴스레터(또는 웰컴 메일)가 수신되는 시점부터 구독 목록에 자동으로 반영됩니다.',
    empty: '구독 중인 뉴스레터가 없습니다.',
    unsubscribing: '취소 중...',
    unsubscribeManually: '직접 취소하러 가기',
    removeFromList: '취소되었습니다 (목록 제거)',
    unsubscribeUnsupported: '구독 취소를 지원하지 않아요',
    unsubscribe: '구독 취소',
    unsubscribed: '구독이 취소되었습니다.',
    unsubscribeFailed: '구독 취소에 실패했습니다. 다시 시도해주세요.',
    keep: '아니요, 유지할래요',
    modal: {
      unsubscribe: {
        title: '구독을 취소하시겠습니까?',
        description:
          '구독을 취소하면 해당 뉴스레터의\n새로운 소식을 받아볼 수 없습니다.',
        confirm: '네, 취소할래요',
      },
      remove: {
        title: '구독 취소를 완료하셨나요?',
        description:
          '취소하지 않고 목록에서 제거하면\n뉴스레터가 계속 올 수 있어요.',
        confirm: '네, 취소했어요',
      },
    },
  },
  rewards: {
    title: '선물함',
    loading: '선물을 불러오는 중이에요.',
    empty: '아직 받은 선물이 없어요.',
    couponAlt: '이벤트 쿠폰',
    issuedAt: '{{date}} 발급',
  },
  notification: {
    permissionRequired:
      '알림을 수신하려면 앱 설정에서 알림 권한을 허용해 주세요.',
    openSettings: '앱 설정 열기',
    accountLinked: '* 알림 설정은 계정과 연동돼요.',
    globalUpdateFailed:
      '전체 알림 설정 변경에 실패했습니다. 다시 시도해주세요.',
    categoryUpdateFailed:
      '{{category}} 알림 설정 변경에 실패했습니다. 다시 시도해주세요.',
    settings: {
      article: {
        label: '아티클 알림',
        hint: '새로운 아티클 도착 알림',
      },
      event: {
        label: '이벤트 알림',
        hint: '이벤트 및 프로모션 알림',
      },
      challengeStart: {
        label: '챌린지 시작 알림',
        hint: '챌린지 시작일 알림',
      },
      challengeTodoReminder: {
        label: '챌린지 리마인드 알림',
        hint: '오늘의 챌린지 목표 리마인드 알림',
      },
      inquiryMessageArrival: {
        label: '1:1 채팅 문의 알림',
        hint: '문의 답변이 도착하면 알림',
      },
    },
  },
} as const;
