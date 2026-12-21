import { Flex, Text, useDevice } from '@bombom/shared/ui-web';
import { keyframes } from '@emotion/react';
import styled from '@emotion/styled';
import { useMemo } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';
import { Trans, useTranslation } from 'react-i18next';
import { useCaptcha } from '../../hooks/useCaptcha';
import { useIssueCouponMutation } from '../../hooks/useIssueCouponMutation';
import { ENV } from '@/apis/env';
import { useCountdown } from '@/hooks/useCountdown';
import type { QueueEntry } from '@/apis/event/event.api';
import type { Device } from '@bombom/shared/ui-web';

interface ReadyStateProps {
  queueEntry: QueueEntry;
  refetchQueueEntry: () => void;
}

const ReadyState = ({ queueEntry, refetchQueueEntry }: ReadyStateProps) => {
  const { t } = useTranslation();
  const device = useDevice();
  const { isCaptchaValid } = useCaptcha();
  const { mutate: issueCoupon } = useIssueCouponMutation({
    couponName: queueEntry.couponName,
  });

  const expiredCaptchaTime = useMemo(
    () =>
      queueEntry.activeExpiresInSeconds
        ? new Date(Date.now() + queueEntry.activeExpiresInSeconds * 1000)
        : null,
    [],
  );

  const { leftTime, isCompleting } = useCountdown({
    targetTime:
      expiredCaptchaTime ?? new Date(Date.now() + 1000 * 60 * 2).toISOString(),
    onComplete: expiredCaptchaTime ? refetchQueueEntry : undefined,
    completeDelay: 2000,
  });

  const handleCaptchaChange = async (token: string | null) => {
    if (token) {
      const isValid = await isCaptchaValid(token);
      if (isValid) {
        issueCoupon();
      }
    }
  };

  return (
    <Flex direction="column" gap={16} align="center">
      <ReadyMessage>{t('event.queue.ready.message')}</ReadyMessage>

      <ReCAPTCHA
        sitekey={ENV.captchaSiteKey}
        onChange={handleCaptchaChange}
        size={device === 'mobile' ? 'compact' : 'normal'}
      />

      {expiredCaptchaTime && (
        <Flex direction="column" gap={4} align="center" justify="center">
          <Text font={device === 'mobile' ? 't3Regular' : 't5Regular'}>
            {isCompleting ? (
              t('event.queue.ready.expired')
            ) : (
              <Trans
                i18nKey="event.queue.ready.expiresIn"
                values={{ seconds: leftTime.totalSeconds }}
                components={{ highlight: <HighLight /> }}
              />
            )}
          </Text>
          <Text
            font={device === 'mobile' ? 't1Regular' : 't3Regular'}
            color="textTertiary"
          >
            {isCompleting
              ? t('event.queue.ready.leaving')
              : t('event.queue.ready.passBeforeExpiry')}
          </Text>
          {isCompleting && (
            <LoadingSpinner device={device}>
              <SpinnerDot delay={0} />
              <SpinnerDot delay={0.2} />
              <SpinnerDot delay={0.4} />
            </LoadingSpinner>
          )}
        </Flex>
      )}
    </Flex>
  );
};

export default ReadyState;

const ReadyMessage = styled.p`
  color: ${({ theme }) => theme.colors.black};
  font: ${({ theme }) => theme.fonts.t7Bold};
  text-align: center;
`;

const HighLight = styled.span`
  color: ${({ theme }) => theme.colors.primaryBomBom};
`;

const pulse = keyframes`
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.2);
    opacity: 0.6;
  }
`;

const LoadingSpinner = styled.div<{ device: Device }>`
  margin-top: 8px;

  display: flex;
  gap: ${({ device }) => (device === 'mobile' ? '8px' : '12px')};
  align-items: center;
  justify-content: center;
`;

const SpinnerDot = styled.div<{ delay: number }>`
  width: 12px;
  height: 12px;
  border: 2px solid ${({ theme }) => theme.colors.black};
  border-radius: 50%;

  background-color: ${({ theme }) => theme.colors.primaryBomBom};

  animation: ${pulse} 1.4s ease-in-out infinite;

  animation-delay: ${({ delay }) => delay}s;
`;
