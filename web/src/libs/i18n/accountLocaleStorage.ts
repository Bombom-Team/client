import { createStorage } from '@/utils/localStorage';

// 로그인한 회원의 계정 언어. 다음 시작 때 프로필 응답을 기다리지 않고 계정 언어로 그려,
// 브라우저 언어로 잠깐 그렸다가 계정 언어로 바뀌는 깜빡임을 막는다. 로그아웃·탈퇴 때 지운다.
export const accountLocaleStorage = createStorage<string>(
  'bombom_account_locale',
);
