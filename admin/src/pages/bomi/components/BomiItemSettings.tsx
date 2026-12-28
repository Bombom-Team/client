import styled from '@emotion/styled';
import { useState } from 'react';
import BomiVisibilityConfirmModal from './BomiVisibilityConfirmModal';
import { MAX_BOMI_ITEM_NAME_LENGTH } from '../constants/bomiLayers';
import { useUpdateBomiItemNameMutation } from '../hooks/useUpdateBomiItemNameMutation';
import { useUpdateBomiItemVisibilityMutation } from '../hooks/useUpdateBomiItemVisibilityMutation';
import { Button } from '@/components/Button';
import type { BomiItem } from '@/apis/bomi/bomi.api';
import type { FormEvent } from 'react';

interface BomiItemSettingsProps {
  item: BomiItem;
}

const getVisibilityLockReason = ({ slot, isDefault }: BomiItem) => {
  if (slot === 'BODY') {
    return '맨몸은 모든 봄이의 바탕이라 비공개로 바꿀 수 없습니다.';
  }
  if (isDefault) {
    return '디폴트 착용 아이템은 비공개 아이템을 입은 회원을 갈아입힐 대상이라 비공개로 바꿀 수 없습니다.';
  }
  return null;
};

const BomiItemSettings = ({ item }: BomiItemSettingsProps) => {
  const [nameInput, setNameInput] = useState(item.name);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const { mutate: updateName, isPending: isUpdatingName } =
    useUpdateBomiItemNameMutation();
  const { mutate: updateVisibility, isPending: isUpdatingVisibility } =
    useUpdateBomiItemVisibilityMutation({ slot: item.slot });

  const trimmedName = nameInput.trim();
  const isNameValid =
    trimmedName.length > 0 && trimmedName.length <= MAX_BOMI_ITEM_NAME_LENGTH;
  const lockReason = getVisibilityLockReason(item);

  const handleNameSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!isNameValid || trimmedName === item.name) return;
    updateName({ itemId: item.id, name: trimmedName });
  };

  const handleVisibilityClick = () => {
    if (!item.isVisible) {
      if (!confirm(`${item.name}을(를) 다시 공개할까요?`)) return;
      updateVisibility({ itemId: item.id, isVisible: true });
      return;
    }
    setIsConfirmOpen(true);
  };

  return (
    <Container>
      <Field onSubmit={handleNameSubmit}>
        <Label htmlFor="bomi-item-name">이름</Label>
        <Row>
          <NameInput
            id="bomi-item-name"
            value={nameInput}
            maxLength={MAX_BOMI_ITEM_NAME_LENGTH}
            onChange={(event) => setNameInput(event.target.value)}
          />
          <Button
            type="submit"
            size="sm"
            disabled={
              !isNameValid || trimmedName === item.name || isUpdatingName
            }
          >
            {isUpdatingName ? '저장 중...' : '이름 저장'}
          </Button>
        </Row>
      </Field>
      <Field as="div">
        <Label as="span">공개 여부</Label>
        <Row>
          <VisibilityText isVisible={item.isVisible}>
            {item.isVisible ? '공개 중' : '비공개'}
          </VisibilityText>
          <Button
            size="sm"
            variant={item.isVisible ? 'secondary' : 'primary'}
            disabled={lockReason !== null || isUpdatingVisibility}
            onClick={handleVisibilityClick}
          >
            {item.isVisible ? '비공개로 바꾸기' : '공개로 바꾸기'}
          </Button>
        </Row>
        {lockReason && <Hint>{lockReason}</Hint>}
      </Field>
      {isConfirmOpen && (
        <BomiVisibilityConfirmModal
          item={item}
          onClose={() => setIsConfirmOpen(false)}
        />
      )}
    </Container>
  );
};

export default BomiItemSettings;

const Container = styled.div`
  padding-bottom: ${({ theme }) => theme.spacing.lg};
  border-bottom: 1px solid ${({ theme }) => theme.colors.gray200};

  display: flex;
  gap: ${({ theme }) => theme.spacing.xl};
  flex-wrap: wrap;
`;

const Field = styled.form`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  flex-direction: column;
`;

const Label = styled.label`
  color: ${({ theme }) => theme.colors.gray700};
  font-weight: ${({ theme }) => theme.fontWeight.medium};
  font-size: ${({ theme }) => theme.fontSize.sm};
`;

const Row = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  align-items: center;
`;

const NameInput = styled.input`
  width: 280px;
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  border: 1px solid ${({ theme }) => theme.colors.gray300};
  border-radius: ${({ theme }) => theme.borderRadius.md};

  font-size: ${({ theme }) => theme.fontSize.base};

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const VisibilityText = styled.span<{ isVisible: boolean }>`
  color: ${({ isVisible, theme }) =>
    isVisible ? theme.colors.success : theme.colors.gray500};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  font-size: ${({ theme }) => theme.fontSize.sm};
`;

const Hint = styled.p`
  max-width: 360px;

  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.xs};
`;
