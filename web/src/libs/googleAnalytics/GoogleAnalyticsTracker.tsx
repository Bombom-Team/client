import { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { trackPendingSignUp } from '@/libs/googleAnalytics/retentionEvents';
import usePageTracking from '@/libs/googleAnalytics/usePageTracking';
import { syncPostHogMember } from '@/libs/posthog/syncPostHogMember';

const GoogleAnalyticsTracker = () => {
  const { userProfile, isLoading } = useAuth();
  const userId = userProfile?.id;

  usePageTracking({
    enabled: !isLoading,
    userId,
  });

  useEffect(() => {
    if (isLoading) return;

    syncPostHogMember(userId ?? null);
    if (userId !== undefined) trackPendingSignUp();
  }, [isLoading, userId]);

  return null;
};

export default GoogleAnalyticsTracker;
