import { newTrackingId } from './context';
import { isProductEvent } from './events';
import { completeFlow } from './flow';
import { trackPostHogEvent } from './posthog';
import type { ProductEvent, ProductProperties } from './events';

export const trackAction = (
  action: ProductEvent,
  properties: ProductProperties = {},
) => ({
  action,
  properties,
});

interface Mutation {
  meta?: Record<string, unknown>;
}

const attempts = new WeakMap<Mutation, string>();

// 요청 본문과 응답에는 사용자 입력이 들어갈 수 있어 명시한 메타데이터만 전달한다.
export const recordMutation = (
  mutation: Mutation,
  phase: 'start' | 'success' | 'failure',
) => {
  const action = mutation.meta?.action;
  if (typeof action !== 'string' || !isProductEvent(action)) return;
  if (phase === 'start') attempts.set(mutation, newTrackingId() ?? '');
  const attempt_id = attempts.get(mutation);
  const fields = mutation.meta?.properties;
  const properties = {
    ...(fields && typeof fields === 'object' ? fields : {}),
    attempt_id,
  };
  if (phase === 'success') {
    trackPostHogEvent(action, properties);
    completeFlow(action);
  } else {
    trackPostHogEvent(phase === 'start' ? 'action_started' : 'action_failed', {
      ...properties,
      action,
    });
  }
  if (phase !== 'start') attempts.delete(mutation);
};
