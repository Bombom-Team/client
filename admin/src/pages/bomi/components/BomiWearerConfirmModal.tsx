import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { bomiQueries } from '@/apis/bomi/bomi.query';
import { Button } from '@/components/Button';

interface BomiWearerConfirmModalProps {
  itemId: number;
  title: string;
  // 입고 있는 회원 수 뒤에 붙는 결과 안내. 예: '삭제하면 기본 아이템으로 갈아입혀요'
  wearerNotice: string;
  description: string;
  confirmLabel: string;
  pendingLabel: string;
  isPending: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

// 되돌리기 어려운 작업 전에 입고 있는 회원 수를 보여 주고 확인받는다
const BomiWearerConfirmModal = ({
  itemId,
  title,
  wearerNotice,
  description,
  confirmLabel,
  pendingLabel,
  isPending,
  onConfirm,
  onClose,
}: BomiWearerConfirmModalProps) => {
  const {
    data: wearerCountData,
    isPending: isCountLoading,
    isError: isCountError,
  } = useQuery(bomiQueries.wearerCount(itemId));

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  const getMessage = () => {
    if (isCountLoading) return '입고 있는 회원 수를 확인하는 중...';
    if (isCountError) {
      return `입고 있는 회원 수를 확인하지 못했어요. ${wearerNotice}.`;
    }
    const { wearerCount } = wearerCountData;
    if (wearerCount === 0) return '입고 있는 회원이 없어요.';
    return `${wearerCount}명이 입고 있어요. ${wearerNotice}.`;
  };

  return (
    <ModalOverlay onClick={onClose}>
      <Container
        role="dialog"
        aria-modal="true"
        aria-labelledby="bomi-wearer-confirm-title"
        onClick={(event) => event.stopPropagation()}
      >
        <Title id="bomi-wearer-confirm-title">{title}</Title>
        <Message role="status">{getMessage()}</Message>
        <Description>{description}</Description>
        <Actions>
          <Button variant="secondary" onClick={onClose}>
            취소
          </Button>
          <Button
            variant="danger"
            disabled={isCountLoading || isPending}
            onClick={onConfirm}
          >
            {isPending ? pendingLabel : confirmLabel}
          </Button>
        </Actions>
      </Container>
    </ModalOverlay>
  );
};

export default BomiWearerConfirmModal;

const ModalOverlay = styled.div`
  position: fixed;
  z-index: 1000;
  padding: ${({ theme }) => theme.spacing.lg};

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: rgb(15 23 42 / 45%);

  inset: 0;
`;

const Container = styled.div`
  width: min(480px, 100%);
  padding: ${({ theme }) => theme.spacing.lg};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  box-shadow: ${({ theme }) => theme.shadows.md};

  display: flex;
  gap: ${({ theme }) => theme.spacing.md};
  flex-direction: column;

  background-color: ${({ theme }) => theme.colors.white};
`;

const Title = styled.h4`
  color: ${({ theme }) => theme.colors.gray900};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  font-size: ${({ theme }) => theme.fontSize.lg};
`;

const Message = styled.p`
  color: ${({ theme }) => theme.colors.gray900};
  font-size: ${({ theme }) => theme.fontSize.base};
`;

const Description = styled.p`
  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.sm};
  white-space: pre-line;
`;

const Actions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  justify-content: flex-end;
`;
