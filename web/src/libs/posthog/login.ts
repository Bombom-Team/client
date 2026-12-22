import { newTrackingId } from './context';
import { trackPostHogEvent } from './posthog';
import { createSessionStorage } from '@/utils/sessionStorage';

const LOGIN_EXPIRY_MS = 30 * 60 * 1000;

type LoginAttempt = {
  flowId: string | null;
  provider: 'google' | 'apple';
  startedAt: number;
};

const loginAttemptStorage = createSessionStorage<LoginAttempt | null>(
  'posthog-login',
  null,
);

export const startLogin = (provider: LoginAttempt['provider']) => {
  const flowId = newTrackingId();
  trackPostHogEvent('login_started', { flow_id: flowId, provider });
  loginAttemptStorage.set({
    flowId: flowId ?? null,
    provider,
    startedAt: Date.now(),
  });
};

const RESULT_EVENTS = {
  success: 'login_completed',
  failure: 'login_failed',
  cancelled: 'action_cancelled',
} as const;

export const finishLogin = (result: keyof typeof RESULT_EVENTS | 'signup') => {
  const attempt = loginAttemptStorage.get();
  if (!attempt) return;
  loginAttemptStorage.remove();
  if (result === 'signup' || Date.now() - attempt.startedAt > LOGIN_EXPIRY_MS)
    return;
  trackPostHogEvent(RESULT_EVENTS[result], {
    provider: attempt.provider,
    flow_id: attempt.flowId ?? undefined,
    action: 'login_completed',
  });
};
