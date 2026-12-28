import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useUpdateBomiItemVisibilityMutation } from '../hooks/useUpdateBomiItemVisibilityMutation';
import { isBomiRequiredSlot } from '../utils/bomiLayers';
import { bomiQueries } from '@/apis/bomi/bomi.query';
import { Button } from '@/components/Button';
import type { BomiItem } from '@/apis/bomi/bomi.api';

interface BomiVisibilityConfirmModalProps {
  item: BomiItem;
  onClose: () => void;
}

const BomiVisibilityConfirmModal = ({
  item,
  onClose,
}: BomiVisibilityConfirmModalProps) => {
  const {
    data: wearerCountData,
    isPending: isCountLoading,
    isError: isCountError,
  } = useQuery(bomiQueries.wearerCount(item.id));
  const { mutate: updateVisibility, isPending: isUpdating } =
    useUpdateBomiItemVisibilityMutation({
      slot: item.slot,
      onSuccess: onClose,
    });

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  const redressText = isBomiRequiredSlot(item.slot)
    ? '기본 아이템으로 갈아입혀요'
    : '이 아이템을 벗겨요';

  const getMessage = () => {
    if (isCountLoading) return '입고 있는 회원 수를 확인하는 중...';
    if (isCountError) {
      return `입고 있는 회원 수를 확인하지 못했어요. 비공개로 바꾸면 입고 있는 회원은 ${redressText}.`;
    }
    const { wearerCount } = wearerCountData;
    if (wearerCount === 0) return '입고 있는 회원이 없어요.';
    return `${wearerCount}명이 입고 있어요. 비공개로 바꾸면 ${redressText}.`;
  };

  return (
    <ModalOverlay onClick={onClose}>
      <Container
        role="dialog"
        aria-modal="true"
        aria-labelledby="bomi-visibility-title"
        onClick={(event) => event.stopPropagation()}
      >
        <Title id="bomi-visibility-title">
          {item.name}을(를) 비공개로 바꿀까요?
        </Title>
        <Message role="status">{getMessage()}</Message>
        <Description>
          비공개 아이템은 꾸미기 화면에 보이지 않고 새로 입을 수 없습니다.
        </Description>
        <Actions>
          <Button variant="secondary" onClick={onClose}>
            취소
          </Button>
          <Button
            variant="danger"
            disabled={isCountLoading || isUpdating}
            onClick={() =>
              updateVisibility({ itemId: item.id, isVisible: false })
            }
          >
            {isUpdating ? '바꾸는 중...' : '비공개로 바꾸기'}
          </Button>
        </Actions>
      </Container>
    </ModalOverlay>
  );
};

export default BomiVisibilityConfirmModal;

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
`;

const Actions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  justify-content: flex-end;
`;
