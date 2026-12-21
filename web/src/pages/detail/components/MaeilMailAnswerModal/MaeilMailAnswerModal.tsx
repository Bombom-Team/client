import { Button, Modal, toast, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getMaeilMailAnswerUrl } from '../../constants/maeilMail';
import { useMaeilMailAnswerMutation } from '../../hooks/useMaeilMailAnswerMutation';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { ChangeEvent } from 'react';

interface MaeilMailAnswerModalProps {
  modalRef: (node: HTMLDivElement) => void;
  isOpen: boolean;
  onClose: () => void;
  articleId: number;
  question: string;
  contentId?: number;
}

const MaeilMailAnswerModal = ({
  modalRef,
  isOpen,
  onClose,
  articleId,
  contentId,
  question,
}: MaeilMailAnswerModalProps) => {
  const { t } = useTranslation();
  const [answer, setAnswer] = useState('');
  const device = useDevice();
  const navigate = useNavigate();

  const { mutate: submitAnswer, isPending: isSubmitting } =
    useMaeilMailAnswerMutation();

  const handleAnswerChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    if (!answer && e.target.value)
      trackPostHogEvent('maeil_mail_answer_started', {});
    setAnswer(e.target.value);
  };

  const handleViewAnswerClick = () => {
    if (contentId === undefined) {
      toast.error(t('article.maeilMailAnswer.viewAnswerFailed'));
      return;
    }
    navigate({ href: getMaeilMailAnswerUrl(contentId, articleId) });
  };

  const handleSubmitClick = () => {
    if (contentId === undefined) {
      toast.error(t('article.maeilMailAnswer.submitFailed'));
      return;
    }

    submitAnswer(
      { articleId, answer },
      {
        onSuccess: () => {
          navigate({ href: getMaeilMailAnswerUrl(contentId, articleId) });
        },
        onError: () => {
          toast.error(t('article.maeilMailAnswer.submitFailed'));
        },
      },
    );
  };

  const isSubmitDisabled = answer.length === 0 || isSubmitting;

  return (
    <Modal
      trackingName="maeil_mail_answer"
      modalRef={modalRef}
      isOpen={isOpen}
      closeModal={onClose}
      position={device === 'mobile' ? 'bottom' : 'center'}
    >
      <Container>
        <Title>{t('article.maeilMailAnswer.title')}</Title>

        {question && (
          <Field>
            <Label>{t('article.maeilMailAnswer.question')}</Label>
            <QuestionBox>
              <QuestionText>{question}</QuestionText>
            </QuestionBox>
          </Field>
        )}

        <Field>
          <Label htmlFor="maeil-mail-answer">
            {t('article.maeilMailAnswer.answer')}
          </Label>
          <Textarea
            id="maeil-mail-answer"
            value={answer}
            onChange={handleAnswerChange}
            placeholder={t('article.maeilMailAnswer.placeholder')}
          />
          <CharacterCount>
            {t('article.maeilMailAnswer.characterCount', {
              count: answer.length,
            })}
          </CharacterCount>
        </Field>
        <ButtonRow>
          <ViewAnswerButton type="button" onClick={handleViewAnswerClick}>
            {t('article.maeilMailAnswer.viewAnswer')}
          </ViewAnswerButton>
          <SubmitButton
            variant="filled"
            onClick={handleSubmitClick}
            disabled={isSubmitDisabled}
          >
            {t('article.maeilMailAnswer.submit')}
          </SubmitButton>
        </ButtonRow>
      </Container>
    </Modal>
  );
};

export default MaeilMailAnswerModal;

const Container = styled.div`
  width: 720px;
  max-width: 100%;
  padding: 8px 0 0;

  display: flex;
  gap: 24px;
  flex-direction: column;
`;

const Title = styled.h2`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t10Bold};
`;

const QuestionBox = styled.div`
  padding: 16px 20px;
  border-radius: 12px;

  display: flex;
  gap: 6px;
  flex-direction: column;

  background-color: ${({ theme }) => theme.colors.primaryInfo};
`;

const QuestionText = styled.p`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Regular};
  line-height: 1.6;

  word-break: keep-all;
`;

const Field = styled.div`
  display: flex;
  gap: 8px;
  flex-direction: column;
`;

const Label = styled.label`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const Textarea = styled.textarea`
  min-height: 160px;
  padding: 12px 14px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 12px;

  background-color: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Regular};

  resize: vertical;

  &::placeholder {
    color: ${({ theme }) => theme.colors.textTertiary};
  }

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primaryBomBom};
  }

  &:disabled {
    background-color: ${({ theme }) => theme.colors.backgroundHover};
    color: ${({ theme }) => theme.colors.textSecondary};

    cursor: not-allowed;
    resize: none;
  }
`;

const CharacterCount = styled.p`
  margin-left: auto;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;

const ButtonRow = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
`;

const ViewAnswerButton = styled.button`
  padding: 8px 4px;
  border: none;

  background: none;
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Regular};

  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 2px;

  &:hover {
    color: ${({ theme }) => theme.colors.textPrimary};
  }
`;

const SubmitButton = styled(Button)`
  height: 48px;
  border-radius: 24px;

  flex: 1;

  font: ${({ theme }) => theme.fonts.t6Regular};
`;
