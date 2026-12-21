import { Button, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useParams } from '@tanstack/react-router';
import { useState } from 'react';
import CommentEditor from './CommentEditor';
import NewsletterSelector from './NewsletterSelector';
import QuotationSelector from './QuotationSelector';
import { COMMENT_VALIDATION } from '../../constants/comment';
import useAddChallengeCommentMutation from '../../hooks/useAddChallengeCommentMutation';
import { queries } from '@/apis/queries';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { useChallengeActivityStartTracking } from '@/pages/challenge/hooks/useChallengeActivityStartTracking';
import type { CandidateArticles } from '../../types/comment';
import SparklesIcon from '#/assets/svg/sparkles.svg';

interface AddCommentModalContentProps {
  closeCommentModal: () => void;
  candidateArticles: CandidateArticles;
  onFirstCompletion: () => void;
  onAddComplete: () => void;
}

const AddCommentModalContent = ({
  closeCommentModal,
  candidateArticles,
  onFirstCompletion,
  onAddComplete,
}: AddCommentModalContentProps) => {
  const [selectedArticleId, setSelectedArticleId] = useState<number | null>(
    null,
  );
  const [selectedQuotationId, setSelectedQuotationId] = useState<number | null>(
    null,
  );
  const [comment, setComment] = useState('');
  const [showArticleError, setShowArticleError] = useState(false);
  const [showCommentError, setShowCommentError] = useState(false);

  const device = useDevice();
  const isMobile = device === 'mobile';

  const { challengeId } = useParams({
    from: '/_bombom/_main/challenge/$challengeId/comments',
  });

  const { data: memberProgress } = useQuery(
    queries.memberProgress(Number(challengeId)),
  );

  const isAttendanceEligible =
    memberProgress?.todayTodos?.some(
      (todo) =>
        todo.challengeTodoType === 'COMMENT' &&
        todo.challengeTodoStatus === 'INCOMPLETE',
    ) ?? false;

  const trackActivityStart = useChallengeActivityStartTracking({
    challengeId: Number(challengeId),
    isAttendanceEligible,
  });

  const { data: highlights } = useQuery({
    ...queries.challengeArticleHighlights({
      articleId: selectedArticleId!,
      page: 0,
      size: 100,
    }),
    enabled: selectedArticleId !== null,
  });

  const quotations = highlights?.content ?? [];

  const { mutate: addChallengeComment } = useAddChallengeCommentMutation({
    challengeId: Number(challengeId),
    onSuccess: (response) => {
      onAddComplete();
      if (response.isFirstCompletion) {
        onFirstCompletion();
      }
    },
  });

  const selectArticle = (articleId: number) => {
    trackPostHogEvent('comment_source_selected', {
      article_id: articleId,
      challenge_id: Number(challengeId),
    });
    setShowArticleError(false);
    setSelectedArticleId(articleId);
    setSelectedQuotationId(null);
  };

  const editComment = (value: string) => {
    trackActivityStart(value);

    if (value.length >= COMMENT_VALIDATION.minLength) {
      setShowCommentError(false);
    }
    setComment(value);
  };

  const selectQuotation = (id: number, text: string) => {
    trackPostHogEvent('comment_quote_changed', {
      enabled: id !== selectedQuotationId,
      challenge_id: Number(challengeId),
    });
    if (selectedQuotationId === id) {
      setSelectedQuotationId(null);
    } else {
      setSelectedQuotationId(id);
      editComment(text);
    }
  };

  const removeQuotation = () => {
    trackPostHogEvent('comment_quote_changed', {
      enabled: false,
      challenge_id: Number(challengeId),
    });
    setSelectedQuotationId(null);
  };

  const resetForm = () => {
    editComment('');
    setSelectedArticleId(null);
    setSelectedQuotationId(null);
    setShowArticleError(false);
  };

  const confirmComment = () => {
    if (!selectedArticleId) return;

    const selectedQuotation = selectedQuotationId
      ? quotations.find(
          ({ highlightId }) => highlightId === selectedQuotationId,
        )
      : null;

    addChallengeComment({
      articleId: selectedArticleId,
      comment,
      quotation: selectedQuotation?.text,
    });

    closeCommentModal();
    resetForm();
  };

  const handleAddCommentClick = () => {
    const isCommentValid = comment.length >= COMMENT_VALIDATION.minLength;
    const isArticleValid = selectedArticleId !== null;

    if (isCommentValid && isArticleValid) {
      confirmComment();
    } else {
      if (!isArticleValid) {
        setShowArticleError(true);
      }
      if (!isCommentValid) {
        setShowCommentError(true);
      }
    }
  };

  return (
    <>
      <Container isMobile={isMobile}>
        <NewsletterSelector
          selectedArticleId={selectedArticleId}
          onArticleSelect={selectArticle}
          articles={candidateArticles}
          showError={showArticleError}
        />

        {selectedArticleId && (
          <QuotationSelector
            quotations={quotations}
            selectedQuotationId={selectedQuotationId}
            onQuotationSelect={selectQuotation}
            onRemoveQuotation={removeQuotation}
          />
        )}

        <CommentEditor
          comment={comment}
          onCommentChange={(value) => editComment(value)}
          minLength={COMMENT_VALIDATION.minLength}
          maxLength={COMMENT_VALIDATION.maxLength}
          showError={showCommentError}
        />

        <TipSection isMobile={isMobile}>
          <TipTitleWrapper>
            <SparklesIcon width={12} height={12} />
            <TipTitle>팁</TipTitle>
          </TipTitleWrapper>
          <TipList>
            <TipItem>• 하이라이트를 클릭하면 인용구로 삽입됩니다.</TipItem>
            <TipItem>
              • 20자 이상의 메모를 코멘트로 바로 사용할 수 있어요.
            </TipItem>
            <TipItem>
              • 한 줄이면 충분해요. 완벽한 리뷰보다 솔직한 감상이 좋아요!
            </TipItem>
          </TipList>
        </TipSection>

        <ButtonWrapper>
          <StyledButton onClick={handleAddCommentClick}>등록하기</StyledButton>
          <StyledButton variant="outlined" onClick={closeCommentModal}>
            취소
          </StyledButton>
        </ButtonWrapper>
      </Container>
    </>
  );
};

export default AddCommentModalContent;

const Container = styled.div<{ isMobile: boolean }>`
  width: ${({ isMobile }) => (isMobile ? '100%' : '560px')};

  display: flex;
  gap: ${({ isMobile }) => (isMobile ? '24px' : '28px')};
  flex-direction: column;
`;

const TipSection = styled.div<{ isMobile: boolean }>`
  padding: ${({ isMobile }) => (isMobile ? '4px 8px' : '8px 12px')};
  border-radius: 8px;

  display: flex;
  flex-direction: column;

  background-color: ${({ theme }) => theme.colors.primaryInfo};
`;

const TipTitleWrapper = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;
`;

const TipTitle = styled.p`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5SemiBold};
`;

const TipList = styled.ul`
  display: flex;
  gap: 4px;
  flex-direction: column;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;

const TipItem = styled.li``;

const ButtonWrapper = styled.div`
  display: flex;
  gap: 12px;
`;

const StyledButton = styled(Button)`
  flex: 1;
  font: ${({ theme }) => theme.fonts.t6Regular};
`;
