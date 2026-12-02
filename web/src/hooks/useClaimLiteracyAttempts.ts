import { useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { visitorIdStorage } from '@/pages/literacy-quiz/constants/localStorage';
import { useClaimAttemptsMutation } from '@/pages/literacy-quiz/hooks/useClaimAttemptsMutation';
import { createStorage } from '@/utils/localStorage';

// 이미 연결한 "회원id:visitorId" 조합. 같은 조합으로는 다시 보내지 않는다.
const claimedStorage = createStorage<string>('bombom-literacy-claimed');

// 비회원으로 문해력 평가를 푼 브라우저에서 로그인하면 그 기록을 회원에 붙인다(가입 전환 집계용).
// 가입 후에는 /literacy로 돌아오지 않으므로, 어느 화면에서든 로그인 상태가 되면 한 번 부른다.
export const useClaimLiteracyAttempts = () => {
  const { userProfile } = useAuth();
  const memberId = userProfile?.id;
  const { mutate: claimAttempts } = useClaimAttemptsMutation();
  // 응답을 기다리는 동안(개발 모드의 effect 재실행 포함) 같은 요청을 겹쳐 보내지 않는다.
  const requestedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const visitorId = visitorIdStorage.get();
    if (!memberId || !visitorId) return;

    const claimKey = `${memberId}:${visitorId}`;
    if (claimedStorage.get() === claimKey) return;
    if (requestedKeyRef.current === claimKey) return;

    requestedKeyRef.current = claimKey;
    claimAttempts(
      { visitorId },
      {
        onSuccess: () => claimedStorage.set(claimKey),
        onError: () => {
          requestedKeyRef.current = null;
        },
      },
    );
  }, [memberId, claimAttempts]);
};
