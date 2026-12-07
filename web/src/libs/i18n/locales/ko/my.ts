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
