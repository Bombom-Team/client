import { getUserProfile } from '@/apis/members/members.api';

// 다른 탭에서 계정이 바뀌면 기존 탭의 프로필과 쿠키가 서로 다른 회원을 가리킬 수 있다.
export const verifyRecapMember = async (memberId: number) => {
  const profile = await getUserProfile();
  if (profile.id !== memberId) {
    window.location.reload();
    throw new Error('로그인 계정이 변경됐어요.');
  }
};
