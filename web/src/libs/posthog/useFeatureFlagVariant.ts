import { useEffect, useState } from 'react';
import { getFeatureFlagVariant } from './featureFlags';
import { runWithPostHog } from './posthog';
import type { FeatureFlagKey, FeatureFlagVariant } from './featureFlags';

// 플래그 값을 읽으면 SDK가 실험 노출($feature_flag_called)을 기록한다
const readFeatureFlagVariant = <Key extends FeatureFlagKey>(key: Key) => {
  let variant: FeatureFlagVariant<Key> | undefined;
  runWithPostHog((sdk) => {
    variant = getFeatureFlagVariant(key, sdk.getFeatureFlag(key));
  });
  return variant;
};

// 플래그를 받기 전이거나 PostHog가 없는 환경(개발 등)에서는 undefined를 반환한다
export const useFeatureFlagVariant = <Key extends FeatureFlagKey>(key: Key) => {
  const [variant, setVariant] = useState(() => readFeatureFlagVariant(key));

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    runWithPostHog((sdk) => {
      unsubscribe = sdk.onFeatureFlags(() =>
        setVariant(readFeatureFlagVariant(key)),
      );
    });
    return () => unsubscribe?.();
  }, [key]);

  return variant;
};
