import { toast } from '@bombom/shared/ui-web';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queries } from '@/apis/queries';
import { postNativeMaeilMailSubscription } from '@/apis/subscriptions/subscriptions.api';
import { track } from '@/libs/posthog';
import type { SubscribeTrack } from '../types/subscribe';

interface UseSubscribeNewsletterMutationParams {
  onSubscribeSuccess: () => void;
}

interface SubscribeNewsletterParams {
  tracks: SubscribeTrack[];
}

export const useSubscribeNewsletterMutation = ({
  onSubscribeSuccess,
}: UseSubscribeNewsletterMutationParams) => {
  const queryClient = useQueryClient();

  return useMutation({
    onMutate: () => {
      const attempt_id = globalThis.crypto?.randomUUID?.();
      track('newsletter_subscription_started', { attempt_id });
      return { attempt_id };
    },
    mutationFn: ({ tracks }: SubscribeNewsletterParams) =>
      postNativeMaeilMailSubscription({
        tracks,
      }),
    onSuccess: (_, __, context) => {
      track('newsletter_subscription_completed', {
        attempt_id: context?.attempt_id,
      });
      queryClient.invalidateQueries({
        queryKey: queries.nativeMaeilMailSubscription().queryKey,
      });
      toast.success('구독을 완료했어요!');
      onSubscribeSuccess();
    },
    onError: (_, __, context) => {
      track('action_failed', { attempt_id: context?.attempt_id });
      toast.error('구독에 실패했습니다. 다시 시도해주세요.');
    },
  });
};
