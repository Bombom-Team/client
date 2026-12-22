import { Flex, Text, useDevice } from '@bombom/shared/ui-web';
import { keyframes } from '@emotion/react';
import styled from '@emotion/styled';
import { Trans, useTranslation } from 'react-i18next';
import type { QueueEntry } from '@/apis/event/event.api';
import type { Device } from '@bombom/shared/ui-web';

interface WaitingStateProps {
  queueEntry: QueueEntry;
}

const WaitingState = ({ queueEntry }: WaitingStateProps) => {
  const { t } = useTranslation();
  const device = useDevice();

  const remainingUserCount = (queueEntry.position ?? 1) - 1;

  return (
    <Flex direction="column" gap={device === 'mobile' ? 12 : 16} align="center">
      <Text
        font={device === 'mobile' ? 't11Bold' : 't13Bold'}
        color="textPrimary"
      >
        {t('event.queue.waiting.title')}
      </Text>
      <WaitingInfo
        font={device === 'mobile' ? 't7Bold' : 't10Bold'}
        color="textPrimary"
      >
        <Trans
          i18nKey="event.queue.waiting.ahead"
          values={{ count: remainingUserCount }}
          components={{ highlight: <Highlight /> }}
        />
      </WaitingInfo>
      <WaitingInfo
        font={device === 'mobile' ? 't7Bold' : 't10Bold'}
        color="textPrimary"
      >
        {remainingUserCount === 0
          ? t('event.queue.waiting.soon')
          : t('event.queue.waiting.inOrder')}
      </WaitingInfo>

      <LoadingSpinner device={device}>
        <SpinnerDot delay={0} />
        <SpinnerDot delay={0.2} />
        <SpinnerDot delay={0.4} />
      </LoadingSpinner>

      <Flex
        direction="column"
        align="flex-start"
        gap={device === 'mobile' ? 8 : 4}
      >
        <Caution
          font={device === 'mobile' ? 't5Regular' : 't6Regular'}
          color="textSecondary"
        >
          {t('event.queue.waiting.resetCaution')}
        </Caution>
        <Caution
          font={device === 'mobile' ? 't5Regular' : 't6Regular'}
          color="textSecondary"
        >
          {t('event.queue.waiting.soldOutCaution')}
        </Caution>
      </Flex>
    </Flex>
  );
};

export default WaitingState;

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

const Caution = styled(Text)`
  line-height: 1.4;
`;

const WaitingInfo = styled(Text)`
  font-weight: 400;
  text-align: center;
`;

const Highlight = styled.strong`
  color: ${({ theme }) => theme.colors.primaryBomBom};
`;
