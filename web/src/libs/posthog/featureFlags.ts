// PostHog 실험 플래그와 variant. 전송 필터는 여기 등록한 플래그의 노출 기록만 보낸다.
export const FEATURE_FLAG_VARIANTS = {
  // 마이페이지 허브 '나의 활동' 첫 항목에 읽기 활동 메뉴를 둘지 비교한다
  'my-page-reading-activity-menu': ['control', 'test'],
} as const;

export type FeatureFlagKey = keyof typeof FEATURE_FLAG_VARIANTS;
export type FeatureFlagVariant<Key extends FeatureFlagKey> =
  (typeof FEATURE_FLAG_VARIANTS)[Key][number];

const isFeatureFlagKey = (key: unknown): key is FeatureFlagKey =>
  typeof key === 'string' &&
  Object.prototype.hasOwnProperty.call(FEATURE_FLAG_VARIANTS, key);

export const getFeatureFlagVariant = <Key extends FeatureFlagKey>(
  key: Key,
  value: unknown,
): FeatureFlagVariant<Key> | undefined =>
  FEATURE_FLAG_VARIANTS[key].find((variant) => variant === value);

// 실험 노출 이벤트($feature_flag_called)에서 플래그 이름과 배정된 variant만 남긴다
export const filterFeatureFlagCalled = ({
  $feature_flag: key,
  $feature_flag_response: response,
}: Record<string, unknown>) => {
  if (!isFeatureFlagKey(key)) return null;
  const variant = getFeatureFlagVariant(key, response);
  if (!variant) return null;
  return {
    $feature_flag: key,
    $feature_flag_response: variant,
    [`$feature/${key}`]: variant,
  };
};
