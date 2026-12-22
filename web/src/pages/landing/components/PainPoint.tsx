import { useScrollVisible, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import ImageWithFallback from '@/components/ImageWithFallback/ImageWithFallback';
import type { AlignType } from '../types/position';
import type { Device } from '@bombom/shared/ui-web';
import type { Theme } from '@emotion/react';
import mails from '#/assets/avif/mails.avif';

const PAIN_POINTS = [
  {
    key: 'hardToFind' as const,
    align: 'left' as const,
  },
  {
    key: 'notReading' as const,
    align: 'right' as const,
  },
  {
    key: 'pilingUp' as const,
    align: 'left' as const,
  },
];

const PainPoint = () => {
  const { t } = useTranslation();
  const device = useDevice();
  const { visibleRef, isVisible } = useScrollVisible(0.4);

  return (
    <Container ref={visibleRef} device={device}>
      <Title device={device}>{t('landing.painPoint.title')}</Title>
      <Subtitle device={device}>
        {t('landing.painPoint.subtitleLine1')}
        <br />
        {t('landing.painPoint.subtitleLine2')}
      </Subtitle>
      <Ellipsis device={device}>...</Ellipsis>
      <PainPointWrapper device={device}>
        {PAIN_POINTS.map((point, index) => (
          <SpeechBubble
            key={index}
            align={point.align}
            isVisible={isVisible}
            device={device}
            index={index}
          >
            {t(`landing.painPoint.points.${point.key}`)}
          </SpeechBubble>
        ))}
      </PainPointWrapper>
      <PromoteWrapper device={device}>
        <MailsImage src={mails} alt="mails" device={device} />
        <PromoteTextBox device={device}>
          <Lead>{t('landing.painPoint.lead')}</Lead>
          <Support>{t('landing.painPoint.support')}</Support>
        </PromoteTextBox>
      </PromoteWrapper>
    </Container>
  );
};

export default PainPoint;

const Container = styled.section<{ device: Device }>`
  width: 100%;
  padding: ${({ device }) => (device === 'mobile' ? '60px 0' : '100px 0')};

  display: flex;
  gap: ${({ device }) => (device === 'mobile' ? '24px' : '40px')};
  flex-direction: column;
  align-items: center;
  justify-content: center;
`;

const Title = styled.h2<{ device: Device }>`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ device, theme }) =>
    device === 'mobile' ? theme.fonts.t11Bold : theme.fonts.t13Bold};
  text-align: center;
`;

const Subtitle = styled.p<{ device: Device }>`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ device, theme }) =>
    device === 'mobile' ? theme.fonts.t6Regular : theme.fonts.t7Regular};
  text-align: center;
`;

const Ellipsis = styled.div<{ device: Device }>`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ device, theme }) =>
    device === 'mobile' ? theme.fonts.t5Regular : theme.fonts.t6Regular};
  letter-spacing: 0.25rem;
`;

const PainPointWrapper = styled.div<{ device: Device }>`
  width: 100%;
  max-width: ${({ device }) => (device === 'mobile' ? '360px' : '720px')};

  display: flex;
  gap: ${({ device }) => (device === 'mobile' ? '20px' : '44px')};
  flex-direction: column;
  align-items: center;
`;

const SpeechBubble = styled.div<{
  align: AlignType;
  device: Device;
  isVisible: boolean;
  index: number;
}>`
  position: relative;
  width: ${({ device }) => (device === 'mobile' ? '100%' : 'fit-content')};
  padding: ${({ device }) => (device === 'mobile' ? '20px 24px' : '24px 32px')};
  border-radius: 20px;

  background-color: ${({ theme }) => theme.colors.primaryLight};
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ device, theme }) =>
    device === 'mobile' ? theme.fonts.t5Regular : theme.fonts.t6Regular};
  text-align: center;

  opacity: 0;

  transform: translate3d(0, 40px, 0);

  ${({ isVisible, index }) =>
    isVisible &&
    `
    animation: fade-in-up 1.2s ease forwards;
    animation-delay: ${index * 0.3}s;
  `}

  @keyframes fade-in-up {
    to {
      opacity: 1;
      transform: translate3d(0, 0, 0);
    }
  }

  ${({ align, device, theme }) =>
    addSpeechBubbleTailStyle(align, device, theme)}
`;

const addSpeechBubbleTailStyle = (
  align: AlignType,
  device: Device,
  theme: Theme,
) => {
  if (device === 'mobile') return '';

  const isLeft = align === 'left';
  return `
    align-self: ${isLeft ? 'flex-start' : 'flex-end'};

    &::before {
      content: '';
      position: absolute;
      bottom: 12px;
      border-style: solid;

      ${isLeft ? 'left' : 'right'}: -36px;
      border-width: ${isLeft ? '18px 48px 4px 0' : '18px 0 4px 48px'};
      border-color: ${
        isLeft
          ? `transparent ${theme.colors.primaryLight} transparent transparent`
          : `transparent transparent transparent ${theme.colors.primaryLight}`
      };
    }
  `;
};

const PromoteWrapper = styled.div<{ device: Device }>`
  margin: ${({ device }) => (device === 'mobile' ? '16px 0' : '32px 0')};

  display: flex;
  gap: ${({ device }) => (device === 'mobile' ? '24px' : '48px')};
  flex-direction: column;
  align-items: center;
`;

const MailsImage = styled(ImageWithFallback)<{ device: Device }>`
  width: 100%;
  max-width: ${({ device }) => (device === 'mobile' ? '280px' : '560px')};
  border-radius: 12px;

  filter: drop-shadow(0 4px 6px rgb(0 0 0 / 10%))
    drop-shadow(0 2px 4px rgb(0 0 0 / 10%));
`;

const PromoteTextBox = styled.div<{ device: Device }>`
  display: flex;
  gap: ${({ device }) => (device === 'mobile' ? '8px' : '12px')};
  flex-direction: column;

  font: ${({ device, theme }) =>
    device === 'mobile' ? theme.fonts.t7Bold : theme.fonts.t10Bold};
  text-align: center;
`;

const Lead = styled.p`
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const Support = styled.p`
  color: ${({ theme }) => theme.colors.primaryBomBom};
`;
