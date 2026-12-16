import { sendMessageToRN } from '@bombom/shared/ui-web';
import { runWithPostHog } from './posthog';
import { isProduction } from '@/utils/environment';

export const syncPostHogMember = (memberId: number | null) => {
  if (!isProduction) return;
  if (memberId !== null && (!Number.isSafeInteger(memberId) || memberId <= 0))
    return;

  sendMessageToRN({ type: 'SYNC_POSTHOG_MEMBER', payload: { memberId } });

  runWithPostHog((sdk) => {
    const currentId = sdk.get_distinct_id();
    const nextId = memberId?.toString();
    if (currentId === nextId) return;

    // 비회원의 가입 전 행동은 유지하고, 다른 회원의 기록은 분리한다.
    if (/^\d+$/.test(currentId)) sdk.reset();
    if (nextId) sdk.identify(nextId);
  });
};
