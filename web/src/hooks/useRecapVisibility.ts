import { useQuery } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import { queries } from '@/apis/queries';
import { campaign } from '@/constants/recapCampaign';
import { useAuth } from '@/contexts/AuthContext';

export const useRecapVisibility = () => {
  const { userProfile } = useAuth();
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
  const { data, isSuccess } = useQuery({
    ...queries.recapVisibility(userProfile?.id ?? 0, campaign.period),
    enabled: active && !!userProfile,
  });
  return active && isSuccess && userProfile ? data : undefined;
};
