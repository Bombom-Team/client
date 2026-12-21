import { Button, useModal } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useNavigate } from '@tanstack/react-router';
import CertificateModal from './CertificateModal';
import { MEDAL_COLORS } from '../../constants/challenge';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { MyCompletedChallenge } from '@/apis/members/members.api';
import type { KeyboardEvent, MouseEvent } from 'react';
import MedalBronzeIcon from '#/assets/svg/medal-bronze.svg';
import MedalGoldIcon from '#/assets/svg/medal-gold.svg';
import MedalSilverIcon from '#/assets/svg/medal-silver.svg';

const MEDAL_ICON = {
  GOLD: MedalGoldIcon,
  SILVER: MedalSilverIcon,
  BRONZE: MedalBronzeIcon,
};

const GRADE_COLOR = {
  GOLD: MEDAL_COLORS.gold,
  SILVER: MEDAL_COLORS.silver,
  BRONZE: MEDAL_COLORS.bronze,
};

interface CompletedChallengeCardProps {
  challenge: MyCompletedChallenge;
}

const CompletedChallengeCard = ({ challenge }: CompletedChallengeCardProps) => {
  const { challengeId, title, startDate, endDate, attendanceRate, grade } =
    challenge;
  const { modalRef, isOpen, openModal, closeModal } = useModal();
  const navigate = useNavigate();

  const isFail = grade === 'FAIL';
  const medalGrade = grade != null && !isFail ? grade : null;
  const MedalIcon = medalGrade ? MEDAL_ICON[medalGrade] : null;
  const gradeColor = medalGrade ? GRADE_COLOR[medalGrade] : null;

  const handleCardClick = () => {
    if (isFail || challengeId == null) return;
    trackPostHogEvent('my_challenge_clicked', {
      challenge_id: challengeId,
      section: 'completed',
    });

    navigate({
      to: '/challenge/$challengeId/dashboard',
      params: { challengeId: String(challengeId) },
    });
  };

  const handleCertButtonClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    openModal();
  };

  const handleCardKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleCardClick();
    }
  };

  return (
    <>
      <Container
        disabled={isFail}
        onClick={handleCardClick}
        onKeyDown={handleCardKeyDown}
        role="button"
        tabIndex={isFail ? -1 : 0}
        aria-disabled={isFail}
      >
        <MedalCircle gradeColor={gradeColor}>
          {MedalIcon ? (
            <MedalIcon width={36} height={36} />
          ) : (
            <MedalPlaceholder>-</MedalPlaceholder>
          )}
        </MedalCircle>

        <Content>
          <Info>
            <Title>{title}</Title>
            <DateText>
              <DatePart>{startDate} ~</DatePart> <DatePart>{endDate}</DatePart>
            </DateText>
            <BottomRow>
              <AttendanceText>
                출석률 <AttendanceValue>{attendanceRate}%</AttendanceValue>
                {isFail && <FailBadge>(탈락)</FailBadge>}
              </AttendanceText>
              {!isFail && (
                <CertButton
                  variant="transparent"
                  onClick={handleCertButtonClick}
                >
                  수료증 확인
                </CertButton>
              )}
            </BottomRow>
          </Info>
        </Content>
      </Container>

      {!isFail && challengeId != null && (
        <CertificateModal
          challengeId={challengeId}
          modalRef={modalRef}
          isOpen={isOpen}
          closeModal={closeModal}
        />
      )}
    </>
  );
};

export default CompletedChallengeCard;

const Container = styled.div<{ disabled?: boolean }>`
  width: 100%;
  padding: 12px 16px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 12px;

  display: flex;
  gap: 12px;
  align-items: center;

  background-color: ${({ theme, disabled }) =>
    disabled ? theme.colors.disabledBackground : theme.colors.white};

  box-sizing: border-box;
  cursor: ${({ disabled }) => (disabled ? 'not-allowed' : 'pointer')};

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primaryBomBom};
    outline-offset: 2px;
  }
`;

const Content = styled.div`
  width: 100%;
  min-width: 0;

  display: flex;
  gap: 4px;
  flex: 1;
  flex-direction: column;
  align-items: flex-start;
`;

const MedalCircle = styled.div<{ gradeColor: string | null }>`
  width: 52px;
  height: 52px;
  border-radius: 50%;

  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme, gradeColor }) =>
    gradeColor ? `${gradeColor}20` : theme.colors.stroke};
`;

const MedalPlaceholder = styled.div`
  width: 52px;
  height: 52px;
  border: 2px solid ${({ theme }) => theme.colors.dividers};
  border-radius: 50%;

  display: flex;
  align-items: center;
  justify-content: center;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;

const Info = styled.div`
  width: 100%;
  min-width: 0;

  display: flex;
  gap: 4px;
  flex-direction: column;
  align-items: flex-start;
`;

const Title = styled.h3`
  overflow: hidden;
  max-width: 100%;
  margin: 0;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Bold};
  white-space: nowrap;

  text-overflow: ellipsis;
`;

const DateText = styled.span`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;

/* 날짜가 하이픈에서 끊기지 않고 시작일과 종료일 사이에서만 줄이 바뀐다. */
const DatePart = styled.span`
  white-space: nowrap;
`;

const AttendanceText = styled.span`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;

const AttendanceValue = styled.span`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t3Bold};
`;

const FailBadge = styled.span`
  margin-left: 4px;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;

const BottomRow = styled.div`
  width: 100%;

  display: flex;
  gap: 4px 8px;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
`;

const CertButton = styled(Button)`
  padding: 0;
  color: ${({ theme }) => theme.colors.primaryBomBom};

  &:hover {
    background-color: transparent;
    text-decoration: underline;
  }
`;
