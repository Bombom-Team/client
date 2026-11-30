import { trackEvent } from '@/libs/googleAnalytics/gaEvents';

// 개편 효과를 보려고 읽기 활동 안에서 사용자가 직접 누른 동작만 남긴다.
// 마우스 hover는 남기지 않는다(지나가기만 해도 쌓여 실제 관심과 구분되지 않음).
export const trackReadingActivityInteraction = (label: string) => {
  trackEvent({
    category: 'ReadingActivity',
    action: '읽기 활동 상호작용',
    label,
  });
};
