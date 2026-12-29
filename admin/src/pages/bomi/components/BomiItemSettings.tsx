import styled from '@emotion/styled';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import BomiWearerConfirmModal from './BomiWearerConfirmModal';
import { MAX_BOMI_ITEM_NAME_LENGTH } from '../constants/bomiLayers';
import { useDeleteBomiItemMutation } from '../hooks/useDeleteBomiItemMutation';
import { useUpdateBomiItemBasicMutation } from '../hooks/useUpdateBomiItemBasicMutation';
import { useUpdateBomiItemNameMutation } from '../hooks/useUpdateBomiItemNameMutation';
import { useUpdateBomiItemVisibilityMutation } from '../hooks/useUpdateBomiItemVisibilityMutation';
import { isBomiRequiredSlot } from '../utils/bomiLayers';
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

type ConfirmTarget = 'visibility' | 'basic' | 'delete';

const BomiItemSettings = ({ item }: BomiItemSettingsProps) => {
  const [nameInput, setNameInput] = useState(item.name);
  const [confirmTarget, setConfirmTarget] = useState<ConfirmTarget | null>(
    null,
  );
  const navigate = useNavigate();
  const closeConfirm = () => setConfirmTarget(null);
  const { mutate: updateName, isPending: isUpdatingName } =
    useUpdateBomiItemNameMutation();
  const { mutate: updateVisibility, isPending: isUpdatingVisibility } =
    useUpdateBomiItemVisibilityMutation({
      slot: item.slot,
      onSuccess: closeConfirm,
    });
  const { mutate: updateBasic, isPending: isUpdatingBasic } =
    useUpdateBomiItemBasicMutation({
      slot: item.slot,
      onSuccess: closeConfirm,
    });
  const { mutate: deleteItem, isPending: isDeleting } =
    useDeleteBomiItemMutation({
      slot: item.slot,
      onSuccess: () => navigate({ to: '/bomi', search: { slot: item.slot } }),
    });

  const trimmedName = nameInput.trim();
  const isNameValid =
    trimmedName.length > 0 && trimmedName.length <= MAX_BOMI_ITEM_NAME_LENGTH;
  const lockReason = getVisibilityLockReason(item);
  // 디폴트 착용 아이템과 맨몸은 갈아입힐 기준이라 지급 방식 변경과 삭제를 보여 주지 않는다
  const isManageable = !item.isDefault && item.slot !== 'BODY';
  const redressText = isBomiRequiredSlot(item.slot)
    ? '기본 아이템으로 갈아입혀요'
    : '이 아이템을 벗겨요';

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
    setConfirmTarget('visibility');
  };

  const handleBasicClick = () => {
    if (!item.isBasic) {
      if (
        !confirm(
          `${item.name}을(를) 기본 아이템으로 바꿀까요?\n모든 회원이 가지게 되고, 기존 보유 기록은 남습니다.`,
        )
      ) {
        return;
      }
      updateBasic({ itemId: item.id, isBasic: true });
      return;
    }
    setConfirmTarget('basic');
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
      {isManageable && (
        <>
          <Field as="div">
            <Label as="span">지급 방식</Label>
            <Row>
              <StatusText>
                {item.isBasic ? '기본 (모든 회원)' : '특별 (부여한 회원만)'}
              </StatusText>
              <Button
                size="sm"
                variant="secondary"
                disabled={isUpdatingBasic}
                onClick={handleBasicClick}
              >
                {item.isBasic ? '특별로 바꾸기' : '기본으로 바꾸기'}
              </Button>
            </Row>
          </Field>
          <Field as="div">
            <Label as="span">삭제</Label>
            <Row>
              <Button
                size="sm"
                variant="danger"
                disabled={isDeleting}
                onClick={() => setConfirmTarget('delete')}
              >
                아이템 삭제
              </Button>
            </Row>
          </Field>
        </>
      )}
      {confirmTarget === 'visibility' && (
        <BomiWearerConfirmModal
          itemId={item.id}
          title={`${item.name}을(를) 비공개로 바꿀까요?`}
          wearerNotice={`비공개로 바꾸면 ${redressText}`}
          description="비공개 아이템은 꾸미기 화면에 보이지 않고 새로 입을 수 없습니다."
          confirmLabel="비공개로 바꾸기"
          pendingLabel="바꾸는 중..."
          isPending={isUpdatingVisibility}
          onConfirm={() =>
            updateVisibility({ itemId: item.id, isVisible: false })
          }
          onClose={closeConfirm}
        />
      )}
      {confirmTarget === 'basic' && (
        <BomiWearerConfirmModal
          itemId={item.id}
          title={`${item.name}을(를) 특별 아이템으로 바꿀까요?`}
          wearerNotice={`그중 보유 기록이 없는 회원은 ${redressText}`}
          description="특별 아이템은 부여한 회원만 가집니다. 예전에 부여받아 보유 기록이 남은 회원은 그대로 입습니다."
          confirmLabel="특별로 바꾸기"
          pendingLabel="바꾸는 중..."
          isPending={isUpdatingBasic}
          onConfirm={() => updateBasic({ itemId: item.id, isBasic: false })}
          onClose={closeConfirm}
        />
      )}
      {confirmTarget === 'delete' && (
        <BomiWearerConfirmModal
          itemId={item.id}
          title={`${item.name}을(를) 삭제할까요?`}
          wearerNotice={`삭제하면 ${redressText}`}
          description={`${item.ownerCount > 0 ? `보유자 ${item.ownerCount}명의 보유 기록도 지워요.\n` : ''}이미지와 아이템이 함께 지워지고 되돌릴 수 없습니다.`}
          confirmLabel="삭제하기"
          pendingLabel="삭제하는 중..."
          isPending={isDeleting}
          onConfirm={() => deleteItem(item.id)}
          onClose={closeConfirm}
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

const StatusText = styled.span`
  color: ${({ theme }) => theme.colors.gray700};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  font-size: ${({ theme }) => theme.fontSize.sm};
`;

const Hint = styled.p`
  max-width: 360px;

  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.xs};
`;
