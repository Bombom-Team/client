import { ApiError } from '@bombom/shared/apis';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { queries } from '@/apis/queries';
import { clearRecapVisibility } from '@/apis/recap/recap.query';
import { recapVisibilityStorage } from '@/apis/recap/recapVisibilityStorage';
import { verifyRecapMember } from '@/apis/recap/verifyRecapMember';
import { campaign } from '@/constants/recapCampaign';

// undefined는 프로필 확인 전, null은 로그아웃 상태다.
export const useRecapVisibilityCache = (
  memberId: number | null | undefined,
) => {
  const client = useQueryClient();
  const previousIdRef = useRef(memberId);

  useEffect(() => {
    let timer: number;
    const clearAtEnd = () => {
      const remaining = campaign.until - Date.now();
      if (remaining <= 0) {
        clearRecapVisibility(client);
        return;
      }
      timer = window.setTimeout(clearAtEnd, Math.min(remaining, 2147483647));
    };
    clearAtEnd();
    return () => window.clearTimeout(timer);
  }, [client]);

  useEffect(() => {
    const previousId = previousIdRef.current;
    if (previousId != null && previousId !== memberId) {
      client.removeQueries({
        queryKey: queries.recapVisibility(previousId, campaign.period).queryKey,
      });
    }
    if (
      memberId === null ||
      (memberId && recapVisibilityStorage.get()?.memberId !== memberId)
    ) {
      recapVisibilityStorage.remove();
    }
    previousIdRef.current = memberId;

    if (
      memberId === undefined ||
      !window.BroadcastChannel ||
      Date.now() >= campaign.until
    ) {
      return;
    }

    // 다른 탭에서 계정이 바뀐 경우에만 프로필을 다시 확인한다.
    const channel = new BroadcastChannel('bombom-recap-member');
    let closed = false;
    channel.onmessage = async ({ data }) => {
      if (
        data === memberId ||
        memberId === null ||
        Date.now() >= campaign.until
      ) {
        return;
      }
      try {
        await verifyRecapMember(memberId);
      } catch (error) {
        // 계정이 다르면 verifyRecapMember가 새로고침한다. 로그아웃도 같은 방식으로 처리한다.
        if (error instanceof ApiError && error.status === 401) {
          window.location.reload();
        }
        return;
      }
      if (closed || Date.now() >= campaign.until) return;

      // 오래된 알림으로 첫 조회를 끊지 않고 현재 화면의 배너만 갱신한다.
      await client.invalidateQueries({
        queryKey: queries.recapVisibility(memberId, campaign.period).queryKey,
        type: 'active',
        exact: true,
      });
    };
    channel.postMessage(memberId);
    return () => {
      closed = true;
      channel.close();
    };
  }, [client, memberId]);
};
