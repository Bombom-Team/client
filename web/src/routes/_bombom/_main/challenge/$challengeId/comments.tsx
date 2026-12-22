import { Button, Modal, useModal, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute, useParams } from '@tanstack/react-router';
import { useRef, useState } from 'react';
import { queries } from '@/apis/queries';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import AddCommentModalContent from '@/pages/challenge/comments/components/AddCommentModal/AddCommentModalContent';
import CommentTimeline from '@/pages/challenge/comments/components/CommentTimeline';
import MobileDateFilter from '@/pages/challenge/comments/components/DateFilter/MobileDateFilter';
import PCDateFilter from '@/pages/challenge/comments/components/DateFilter/PCDateFilter';
import StreakModalContent from '@/pages/challenge/comments/components/StreakModalContent';
import { useChallengeCommentDates } from '@/pages/challenge/comments/hooks/useChallengeCommentDates';
import NoticeIcon from '#/assets/svg/info-circle.svg';

export const Route = createFileRoute(
  '/_bombom/_main/challenge/$challengeId/comments',
)({
  head: () => ({
    meta: [
      {
        title: '봄봄 | 챌린지 한 줄 코멘트',
      },
    ],
  }),
  component: ChallengeComments,
});

function ChallengeComments() {
  const { challengeId } = useParams({
    from: '/_bombom/_main/challenge/$challengeId/comments',
  });

  const { data: challengeInfo } = useQuery(
    queries.challengesInfo(Number(challengeId)),
  );

  const {
    today,
    challengeDates,
    initialSelectedDate,
    isRestDay,
    isFirstDay,
    isChallengeDay,
  } = useChallengeCommentDates({
    startDate: challengeInfo?.startDate,
    endDate: challengeInfo?.endDate,
  });

  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [timeline, setTimeline] = useState<{
    startDate: string | null;
    key: number;
  }>({
    startDate: null,
    key: 0,
  });
  const contentScrollRef = useRef<HTMLDivElement>(null);

  const { data: candidateArticles = [] } = useQuery(
    queries.challengeCommentCandidateArticles({ date: today }),
  );

  const device = useDevice();
  const isMobile = device === 'mobile';

  const { modalRef, openModal, closeModal, isOpen } = useModal();
  const {
    modalRef: firstCompletionModalRef,
    openModal: openFirstCompletionModal,
    closeModal: closeFirstCompletionModal,
    isOpen: isFirstCompletionModalOpen,
  } = useModal();

  const activeDate = selectedDate ?? initialSelectedDate;
  const activeTimelineStart = timeline.startDate ?? initialSelectedDate;

  const selectDate = (date: string) => {
    setSelectedDate(date);
    setTimeline((prev) => ({ startDate: date, key: prev.key + 1 }));
  };

  const changeVisibleDate = (date: string) => {
    setSelectedDate(date);
  };

  useTrackedView(
    'challenge_comments_viewed',
    { challenge_id: Number(challengeId) },
    !!challengeInfo,
  );
  return (
    <Container>
      <StickyHeader isMobile={isMobile}>
        <FilterWrapper isMobile={isMobile}>
          {isMobile ? (
            <MobileDateFilter
              today={today}
              dates={challengeDates}
              selectedDate={activeDate}
              onDateSelect={(date) => {
                trackPostHogEvent('comment_date_selected', {
                  challenge_id: Number(challengeId),
                  day: Number(date.slice(-2)),
                });
                selectDate(date);
              }}
            />
          ) : (
            <PCDateFilter
              today={today}
              dates={challengeDates}
              selectedDate={activeDate}
              onDateSelect={(date) => {
                trackPostHogEvent('comment_date_selected', {
                  challenge_id: Number(challengeId),
                  day: Number(date.slice(-2)),
                });
                selectDate(date);
              }}
            />
          )}
        </FilterWrapper>

        {isChallengeDay(today) && (
          <AddCommentBox>
            <AddCommentTitle>
              오늘 읽은 뉴스레터, 한 줄만 남겨요.
            </AddCommentTitle>
            <AddCommentButton
              onClick={() => {
                trackPostHogEvent('comment_editor_opened', {
                  challenge_id: Number(challengeId),
                  is_edit: false,
                });
                openModal();
              }}
              disabled={isFirstDay(today) || candidateArticles.length === 0}
            >
              {isFirstDay(today)
                ? '첫날에는 코멘트를 작성하지 않아요!'
                : candidateArticles.length > 0
                  ? '코멘트 작성하기'
                  : '오늘 읽은 뉴스레터가 없어요'}
            </AddCommentButton>
          </AddCommentBox>
        )}

        {isRestDay && (
          <NoticeLabel isMobile={isMobile}>
            <NoticeIcon width={20} height={20} />
            오늘은 휴식일이에요. 코멘트를 작성하지 않아요!
          </NoticeLabel>
        )}
      </StickyHeader>

      <ContentWrapper isMobile={isMobile} ref={contentScrollRef}>
        <CommentTimeline
          key={timeline.key}
          challengeId={Number(challengeId)}
          challengeDates={challengeDates}
          initialDate={activeTimelineStart}
          scrollContainerRef={contentScrollRef}
          selectedDate={activeDate}
          today={today}
          onVisibleDateChange={changeVisibleDate}
        />
      </ContentWrapper>

      {candidateArticles.length > 0 && (
        <Modal
          trackingName="comment_write"
          modalRef={modalRef}
          isOpen={isOpen}
          closeModal={closeModal}
          position={device === 'mobile' ? 'bottom' : 'center'}
          showCloseButton={true}
        >
          <AddCommentModalContent
            closeCommentModal={closeModal}
            candidateArticles={candidateArticles}
            onFirstCompletion={openFirstCompletionModal}
            onAddComplete={() => selectDate(today)}
          />
        </Modal>
      )}

      <Modal
        trackingName="challenge_attendance"
        modalRef={firstCompletionModalRef}
        isOpen={isFirstCompletionModalOpen}
        closeModal={closeFirstCompletionModal}
        position={isMobile ? 'fullscreen' : 'center'}
        showCloseButton={!isMobile}
      >
        <StreakModalContent
          onClose={closeFirstCompletionModal}
          challengeId={Number(challengeId)}
        />
      </Modal>
    </Container>
  );
}

const Container = styled.section`
  width: 100%;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
`;

const StickyHeader = styled.div<{ isMobile: boolean }>`
  position: sticky;
  top: ${({ isMobile, theme }) =>
    isMobile
      ? `calc(${theme.heights.headerMobile} + ${theme.safeArea.top})`
      : `calc(${theme.heights.headerPC} + 40px)`};
  z-index: ${({ theme }) => theme.zIndex.panel};
  width: 100%;

  background-color: ${({ theme }) => theme.colors.white};
`;

const FilterWrapper = styled.div<{ isMobile: boolean }>`
  width: 100%;
  padding: ${({ isMobile }) => (isMobile ? '12px 0' : '0 0 8px')};
  border-bottom: 2px solid ${({ theme }) => theme.colors.dividers};

  background-color: ${({ theme }) => theme.colors.white};
`;

const ContentWrapper = styled.div<{ isMobile: boolean }>`
  width: 100%;
  height: ${({ isMobile }) =>
    isMobile ? 'calc(100vh - 220px)' : 'calc(100vh - 260px)'};
  min-height: 240px;
  padding: ${({ isMobile }) => (isMobile ? '20px 0' : '24px')};
  border-top: 1px solid ${({ theme }) => theme.colors.dividers};

  background-color: ${({ theme, isMobile }) =>
    isMobile ? 'none' : theme.colors.backgroundHover};

  overflow-y: auto;
`;

const AddCommentBox = styled.article`
  width: 100%;
  padding: 16px 0;

  display: flex;
  gap: 12px;
  flex-direction: column;
`;

const AddCommentTitle = styled.h3`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t7Bold};
`;

const AddCommentButton = styled(Button)`
  width: 100%;
  font: ${({ theme }) => theme.fonts.t6Regular};

  &:disabled {
    background-color: ${({ theme }) => theme.colors.stroke};
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;

const NoticeLabel = styled.div<{ isMobile: boolean }>`
  width: 100%;
  margin: 16px 0;
  padding: ${({ isMobile }) => (isMobile ? '8px 12px' : '12px 16px')};
  border-radius: 8px;

  display: flex;
  gap: 4px;
  align-items: center;

  background-color: ${({ theme }) => theme.colors.primaryInfo};
`;
