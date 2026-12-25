import type { NativeMaeilMailSubscriptionTrack } from '@/apis/subscriptions/subscriptions.api';

export type Track = NativeMaeilMailSubscriptionTrack;

// 구독 뉴스레터 화면의 묶음. 화면에 보이는 순서와 같다.
export type SubscriptionGroupKey =
  | 'attention'
  | 'subscribed'
  | 'paused'
  | 'unsubscribing';
