import { useQuery } from '@tanstack/react-query';
import { useState, useEffect, useMemo } from 'react';
import { queries } from '@/apis/queries';
import { campaign } from '@/constants/recapCampaign';
import { useAuth } from '@/contexts/AuthContext';

export const useRecapVisibility = () => {
  const { userProfile, isLoading: isProfileLoading } = useAuth();
  const [now, setNow] = useState(Date.now);
  const active = now >= campaign.from && now < campaign.until;
  useEffect(() => {
    if (now >= campaign.until) return;
    const delay = (active ? campaign.until : campaign.from) - Date.now();
    const timer = window.setTimeout(
      () => setNow(Date.now()),
      Math.min(delay, 2147483647),
    );
    return () => window.clearTimeout(timer);
  }, [now, active]);
  const {
    data,
    isSuccess,
    isPending: isQueryPending,
  } = useQuery({
    ...queries.recapVisibility(userProfile?.id ?? 0, campaign.period),
    enabled: active && !!userProfile,
  });
  const visible = active && isSuccess && userProfile ? data : undefined;
  // 리캡 대상인지 아직 모르는 동안. 이때 배너를 먼저 그리면 리캡 없이 그렸다가 리캡이 끼어들며 바뀐다.
  // 쿼리는 로그인 전에는 꺼져 있어 isPending이 계속 true이므로 프로필이 있을 때만 본다.
  const isPending =
    active && (isProfileLoading || (!!userProfile && isQueryPending));
  return useMemo(() => ({ visible, isPending }), [visible, isPending]);
};
