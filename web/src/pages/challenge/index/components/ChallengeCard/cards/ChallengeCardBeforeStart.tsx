import { Button, Flex, Modal, useModal } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useNavigate } from '@tanstack/react-router';
import { Suspense } from 'react';
import ChallengeApplyModal from '../../ChallengeApplyModal/ChallengeApplyModal';
import LoadingModal from '../../ChallengeApplyModal/modals/LoadingModal';
import CardContainer from '../CardContainer';
import { Applicant, CardDetailButton, DDay, Tag, Title } from '../CardElements';
import CardFooter from '../CardFooter';
import CardHeader from '../CardHeader';
import { trackEvent } from '@/libs/googleAnalytics/gaEvents';
import { trackCardClick } from '@/libs/posthog/exposure';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import useChallengeApplyMutation from '@/pages/challenge/index/hooks/useChallengeApplyMutation';
import useChallengeCancelMutation from '@/pages/challenge/index/hooks/useChallengeCancelMutation';
import { getDatesDiff } from '@/utils/date';
import { openExternalLink } from '@/utils/externalLink';
import type { ChallengeCardProps } from '../ChallengeCard';

const ChallengeCardBeforeStart = (props: ChallengeCardProps) => {
  const {
    newsletters,
    participantCount,
    generation,
    startDate,
    endDate,
    title,
    id,
  } = props;
  const navigate = useNavigate();
  const { modalRef, openModal, closeModal, isOpen } = useModal();

  const { mutate: applyChallenge } = useChallengeApplyMutation({
    challengeId: id,
  });
  const { mutate: cancelMutation } = useChallengeCancelMutation({
    challengeId: id,
  });

  const isWeeklyChallenge =
    getDatesDiff(new Date(startDate), new Date(endDate)) <= 7;

  const handleCardClick = () => {
    trackEvent({
      category: 'Challenge',
      action: 'BEFORE_START 카드 클릭',
      label: title,
    });

    if (isWeeklyChallenge) {
      openExternalLink(
        'https://maroon-geranium-880.notion.site/1-2fb03dcf20568089a20ad05cd3de78fe?pvs=74',
      );
    } else {
      trackCardClick('challenge_card_clicked', {
        challenge_id: id,
        position: props.position,
        section: 'challenge',
      });
      navigate({
        to: '/challenge/$challengeId/landing',
        params: { challengeId: id.toString() },
      });
    }
  };

  const handleApplyClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    trackPostHogEvent('challenge_apply_clicked', {
      challenge_id: id,
      section: 'card',
    });
    event.stopPropagation();
    openModal();

    trackEvent({
      category: 'Challenge',
      action: '신청하기 버튼 클릭',
      label: title,
    });
  };

  const handleCancelClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    cancelMutation();

    trackEvent({
      category: 'Challenge',
      action: '신청취소 버튼 클릭',
      label: title,
    });
  };

  return (
    <>
      <CardContainer challenge={props} onClick={handleCardClick}>
        <CardHeader>
          <Flex gap={8} align="center">
            <Tag>{generation}기</Tag>
            {participantCount > 0 && (
              <Applicant>{participantCount}명</Applicant>
            )}
          </Flex>
          <DDay startDate={startDate} />
        </CardHeader>

        <Title>{title}</Title>

        <CardFooter>
          {props.participationInfo?.isJoined ? (
            <ApplyButton variant="outlined" onClick={handleCancelClick}>
              신청취소
            </ApplyButton>
          ) : (
            <ApplyButton onClick={handleApplyClick}>신청하기</ApplyButton>
          )}
          <CardDetailButton>자세히 보기 →</CardDetailButton>
        </CardFooter>
      </CardContainer>

      <Modal
        trackingName="challenge_apply"
        modalRef={modalRef}
        isOpen={isOpen}
        closeModal={closeModal}
        showCloseButton={false}
      >
        <Suspense fallback={<LoadingModal />}>
          <ChallengeApplyModal
            challengeId={id}
            closeModal={closeModal}
            onApply={applyChallenge}
            newsletters={newsletters}
          />
        </Suspense>
      </Modal>
    </>
  );
};

export default ChallengeCardBeforeStart;

const ApplyButton = styled(Button)`
  padding: 10px 16px;
  border-radius: 10px;

  font: ${({ theme }) => theme.fonts.t5SemiBold};
`;
