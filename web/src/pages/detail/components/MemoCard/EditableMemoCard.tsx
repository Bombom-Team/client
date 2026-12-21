import { theme } from '@bombom/shared/theme';
import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { trackEvent } from '@/libs/googleAnalytics/gaEvents';
import { startMemoEdit } from '@/libs/posthog/memoEdit';
import type { MemoSaveCallback } from '@/libs/posthog/memoEdit';
import DeleteIcon from '#/assets/svg/delete.svg';

interface EditableMemoCardProps {
  id: number;
  articleId?: number;
  isLocal?: boolean;
  content: string;
  memo?: string;
  onRemoveButtonClick: ({ id }: { id: number }) => void;
  onMemoChange: (
    id: number,
    memo: string,
    onSettled?: MemoSaveCallback,
  ) => void;
}

const EditableMemoCard = ({
  id,
  articleId,
  isLocal = false,
  content,
  memo,
  onRemoveButtonClick,
  onMemoChange,
}: EditableMemoCardProps) => {
  const { t } = useTranslation();
  const device = useDevice();
  const isMobile = device !== 'pc';
  const textAreaRef = useRef<HTMLTextAreaElement | null>(null);
  const [localMemo, setLocalMemo] = useState(memo);
  const debouncedMemo = useDebouncedValue(localMemo, 500);
  const editRef = useRef<ReturnType<typeof startMemoEdit> | null>(null);
  const isBlurredRef = useRef(false);
  const finishEdit = () => {
    editRef.current?.end();
    editRef.current = null;
  };
  useEffect(() => () => finishEdit(), []);

  const handleRemoveButtonClick = () => {
    onRemoveButtonClick({ id });
    trackEvent({
      category: 'Memo',
      action: '메모 패널 - 하이라이트 삭제',
      label: '아티클 본문',
    });
  };

  useEffect(() => {
    if (debouncedMemo !== memo) {
      const nextMemo = debouncedMemo ?? '';
      onMemoChange(id, nextMemo, editRef.current?.save(nextMemo));
      if (isBlurredRef.current) finishEdit();
      trackEvent({
        category: 'Memo',
        action: '메모 패널 - 메모 수정',
        label: '아티클 본문',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedMemo]);

  useEffect(() => {
    if (!textAreaRef.current) return;

    const el = textAreaRef.current;
    const resizeTextArea = () => {
      el.style.height = 'auto';
      const borderHeight = el.offsetHeight - el.clientHeight;
      el.style.height = `${el.scrollHeight + borderHeight}px`;
    };

    resizeTextArea();

    let width = el.clientWidth;
    const observer = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      resizeTextArea();
    });
    observer.observe(el);
    window.addEventListener('resize', resizeTextArea);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', resizeTextArea);
    };
  }, [localMemo, isMobile]);

  return (
    <Container>
      <MemoContent>
        <MemoContentText>{content}</MemoContentText>
      </MemoContent>

      <NoteMemo
        isMobile={isMobile}
        ref={textAreaRef}
        name="memo"
        rows={1}
        value={localMemo}
        onBlur={() => {
          isBlurredRef.current = true;
          if (localMemo === debouncedMemo || localMemo === memo) finishEdit();
        }}
        onChange={(e) => {
          isBlurredRef.current = false;
          editRef.current ??= startMemoEdit({
            highlightId: id,
            articleId,
            original: memo ?? '',
            isLocal,
          });
          setLocalMemo(e.target.value);
        }}
        placeholder={t('detail.memo.placeholder')}
      />

      <DeleteButton onClick={handleRemoveButtonClick}>
        <DeleteIcon fill={theme.colors.black} width={20} height={20} />
      </DeleteButton>
    </Container>
  );
};

export default EditableMemoCard;

const Container = styled.div`
  position: relative;
  width: 100%;
  padding: 20px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 16px;
  box-shadow: 0 2px 8px rgb(0 0 0 / 4%);

  display: flex;
  gap: 16px;
  flex-direction: column;
  flex-shrink: 0;
  align-items: flex-start;
  align-self: stretch;

  background-color: ${({ theme }) => theme.colors.white};
  text-align: left;

  transition: all 0.2s ease-in-out;

  &:hover {
    box-shadow: 0 8px 24px rgb(0 0 0 / 8%);

    border-color: ${({ theme }) => theme.colors.primaryBomBom};
    transform: translateY(-1px);
  }
`;

const DeleteButton = styled.button`
  margin-left: auto;
  padding: 8px;
  border: none;
  border-radius: 8px;

  background-color: transparent;
  color: ${({ theme }) => theme.colors.textSecondary};

  cursor: pointer;
  transition: all 0.2s ease-in-out;

  &:hover {
    background-color: ${({ theme }) => theme.colors.primaryBomBom};
    color: ${({ theme }) => theme.colors.white};

    transform: scale(1.1);
  }
`;

const MemoContent = styled.div`
  width: 100%;
  padding: 16px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 12px;

  background: linear-gradient(
    135deg,
    ${({ theme }) => theme.colors.disabledBackground} 0%,
    ${({ theme }) => theme.colors.white} 100%
  );

  transition: all 0.2s ease-in-out;
`;

const MemoContentText = styled.p`
  margin: 0;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Regular};

  word-break: break-all;
`;

const NoteMemo = styled.textarea<{ isMobile: boolean }>`
  width: 100%;
  height: auto;
  padding: 16px;
  outline: none;
  border: 2px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 12px;
  box-shadow: none;

  background-color: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme, isMobile }) =>
    isMobile ? theme.fonts.t8Regular : theme.fonts.t5Regular};

  resize: none;
  transition:
    border-color 0.2s ease-in-out,
    box-shadow 0.2s ease-in-out;

  &:focus {
    box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.primaryBomBom}20;
    border-color: ${({ theme }) => theme.colors.primaryBomBom};
  }

  &::placeholder {
    color: ${({ theme }) => theme.colors.textTertiary};
  }
`;
