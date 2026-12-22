import { Button } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useSuspenseQuery } from '@tanstack/react-query';
import AlreadyAppliedModal from './modals/AlreadyAppliedModal';
import AlreadyStartedModal from './modals/AlreadyStartedModal';
import ApplyConfirmModal from './modals/ApplyConfirmModal';
import ErrorModal from './modals/ErrorModal';
import LoginRequiredModal from './modals/LoginRequiredModal';
import SubscribeRequiredModal from './modals/SubscribeRequiredModal';
import { challengeQueries } from '@/apis/challenge/challenge.query';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import type { Challenge } from '@/apis/challenge/challenge.api';

const BLOCKED_STEPS = {
  NOT_LOGGED_IN: 'login',
  NOT_SUBSCRIBED: 'subscription',
  ALREADY_STARTED: 'start',
  ALREADY_APPLIED: 'apply',
  ELIGIBLE: undefined,
} as const;

interface ChallengeApplyModalProps {
  challengeId: number;
  closeModal: () => void;
  onApply: () => void;
  newsletters: Challenge['newsletters'];
}

const ChallengeApplyModal = ({
  challengeId,
  closeModal,
  onApply,
  newsletters,
}: ChallengeApplyModalProps) => {
  const { data: eligibility } = useSuspenseQuery(
    challengeQueries.eligibility(challengeId),
  );

  const blockedStep = eligibility.canApply
    ? undefined
    : BLOCKED_STEPS[eligibility.reason];

  useTrackedView(
    'screen_state_viewed',
    { challenge_id: challengeId, state: 'blocked', step: blockedStep },
    !!blockedStep,
  );

  if (eligibility.canApply) {
    return <ApplyConfirmModal closeModal={closeModal} onApply={onApply} />;
  }

  const hasLoginIssue = eligibility.reason === 'NOT_LOGGED_IN';
  if (hasLoginIssue) {
    return <LoginRequiredModal closeModal={closeModal} />;
  }

  const hasAlreadyStarted = eligibility.reason === 'ALREADY_STARTED';
  if (hasAlreadyStarted) {
    return <AlreadyStartedModal closeModal={closeModal} />;
  }

  const hasAlreadyApplied = eligibility.reason === 'ALREADY_APPLIED';
  if (hasAlreadyApplied) {
    return <AlreadyAppliedModal closeModal={closeModal} />;
  }

  const hasSubscribeIssue = eligibility.reason === 'NOT_SUBSCRIBED';
  if (hasSubscribeIssue) {
    return (
      <SubscribeRequiredModal
        closeModal={closeModal}
        newsletters={newsletters}
      />
    );
  }

  return <ErrorModal closeModal={closeModal} />;
};

export default ChallengeApplyModal;

export const Container = styled.div<{ isMobile: boolean }>`
  width: ${({ isMobile }) => (isMobile ? '320px' : '440px')};

  display: flex;
  gap: ${({ isMobile }) => (isMobile ? '12px' : '20px')};
  flex-direction: column;
  align-items: center;
  justify-content: center;

  text-align: center;
`;

export const ModalTitle = styled.h2`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t10Bold};
`;

export const ModalDescription = styled.p`
  margin: 0;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

export const ModalButtonGroup = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: center;
`;

export const ModalButton = styled(Button)<{ isMobile: boolean }>`
  min-width: ${({ isMobile }) => (isMobile ? '120px' : '160px')};

  font: ${({ theme }) => theme.fonts.t5Regular};
  white-space: nowrap;
`;
