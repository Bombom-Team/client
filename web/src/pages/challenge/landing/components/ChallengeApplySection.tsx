import { Button, Text, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { trackEvent } from '@/libs/googleAnalytics/gaEvents';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { Device } from '@bombom/shared/ui-web';
import type { MouseEvent } from 'react';

interface ChallengeApplySectionProps {
  challengeName: string;
  onApply: (e: MouseEvent) => void;
}

const ChallengeApplySection = ({
  challengeName,
  onApply,
}: ChallengeApplySectionProps) => {
  const device = useDevice();

  const handleApplyClick = (e: MouseEvent) => {
    trackPostHogEvent('challenge_apply_clicked', { section: 'detail' });
    e.stopPropagation();
    onApply(e);

    trackEvent({
      category: 'Challenge',
      action: '신청하기 버튼 클릭',
      label: challengeName,
    });
  };

  return (
    <Container device={device}>
      <Title device={device}>지금 바로 시작하세요</Title>
      <ApplicantButton device={device} onClick={handleApplyClick}>
        챌린지 참여하기
      </ApplicantButton>
      <Text color="textTertiary" font="t3Regular">
        © 2026 Bombom. All rights reserved.
      </Text>
    </Container>
  );
};

export default ChallengeApplySection;

const Container = styled.section<{ device: Device }>`
  width: 100%;
  padding: ${({ device }) =>
    device === 'mobile' ? '48px 12px' : '120px 60px'};

  display: flex;
  gap: ${({ device }) => (device === 'mobile' ? '24px' : '32px')};
  flex-direction: column;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.navy};
`;

const Title = styled.h2<{ device: Device }>`
  color: ${({ theme }) => theme.colors.white};
  font: ${({ device, theme }) =>
    device === 'mobile' ? theme.fonts.t13Bold : theme.fonts.t15Bold};
  text-align: center;
`;

const ApplicantButton = styled(Button)<{ device: Device }>`
  padding: ${({ device }) => (device === 'mobile' ? '16px 24px' : '20px 36px')};
  font: ${({ device, theme }) =>
    device === 'mobile' ? theme.fonts.t7Bold : theme.fonts.t10Bold};

  &:hover {
    opacity: 0.8;
  }
`;
