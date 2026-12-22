import { newTrackingId } from './context';
import { trackPostHogEvent } from './posthog';
import type { ProductEvent, ProductProperties } from './events';

let current: ProductProperties | undefined;
export const enterFlow = (
  action: ProductEvent,
  step: ProductProperties['step'],
) => {
  current = { action, step, flow_id: newTrackingId() };
};
export const flowStep = (step: ProductProperties['step']) => {
  if (current) current = { ...current, step };
};
export const completeFlow = (action: ProductEvent) => {
  if (current?.action === action) current = undefined;
};
export const exitFlow = () => {
  if (current) trackPostHogEvent('flow_exited', current);
  current = undefined;
};
export const activeFlow = () => current?.flow_id;
