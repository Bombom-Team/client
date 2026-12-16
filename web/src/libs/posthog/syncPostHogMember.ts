import { sendMessageToRN } from '@bombom/shared/ui-web';
import { posthog } from './posthog';
import { ENV } from '@/apis/env';
import { isProduction } from '@/utils/environment';

export const syncPostHogMember = (memberId: number | null) => {
  if (!isProduction) return;
  if (memberId !== null && (!Number.isSafeInteger(memberId) || memberId <= 0))
    return;

  sendMessageToRN({ type: 'SYNC_POSTHOG_MEMBER', payload: { memberId } });
  if (!ENV.posthogProjectToken) return;

  const currentId = posthog.get_distinct_id();
  const nextId = memberId?.toString();
  if (currentId === nextId) return;

  // 비회원의 가입 전 행동은 유지하고, 다른 회원의 기록은 분리한다.
  if (/^\d+$/.test(currentId)) posthog.reset();
  if (nextId) posthog.identify(nextId);
};
