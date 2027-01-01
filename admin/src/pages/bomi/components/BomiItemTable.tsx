import styled from '@emotion/styled';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { FiChevronDown, FiChevronUp } from 'react-icons/fi';
import BomiItemPreview from './BomiItemPreview';
import { BOMI_SLOT_LABELS, BOMI_SLOTS } from '../constants/bomi';
import { useUpdateBomiItemOrderMutation } from '../hooks/useUpdateBomiItemOrderMutation';
import { bomiQueries } from '@/apis/bomi/bomi.query';
import { Button } from '@/components/Button';
import type { BomiItem, BomiSlot } from '@/apis/bomi/bomi.api';

const TABLE_COLUMN_COUNT = 6;

interface EditingOrder {
  slot: BomiSlot;
  itemIds: number[];
}

interface BomiItemTableProps {
  // 없으면 전체 부위
  slot?: BomiSlot;
  onSlotChange: (slot?: BomiSlot) => void;
}

const BomiItemTable = ({ slot, onSlotChange }: BomiItemTableProps) => {
  const { data: items } = useSuspenseQuery(bomiQueries.items());
  const [editingOrderState, setEditingOrder] = useState<EditingOrder | null>(
    null,
  );
  const { mutate: saveOrder, isPending: isSavingOrder } =
    useUpdateBomiItemOrderMutation({ onSettled: () => setEditingOrder(null) });
  // 아이템이 있는 부위만 필터로 보여 준다
  const slotsWithItems = BOMI_SLOTS.filter((itemSlot) =>
    items.some((item) => item.slot === itemSlot),
  );
  const shownSlots = slotsWithItems.filter(
    (itemSlot) => !slot || itemSlot === slot,
  );
  // 뒤로가기 등으로 편집 중인 슬롯이 화면에서 빠지면 편집을 끝낸 것으로 본다
  const editingOrder =
    editingOrderState && shownSlots.includes(editingOrderState.slot)
      ? editingOrderState
      : null;

  const handleFilterChange = (nextSlot?: BomiSlot) => {
    setEditingOrder(null);
    onSlotChange(nextSlot);
  };

  const getSlotItems = (itemSlot: BomiSlot) => {
    const slotItems = items.filter((item) => item.slot === itemSlot);
    if (editingOrder?.slot !== itemSlot) return slotItems;
    return editingOrder.itemIds
      .map((id) => slotItems.find((item) => item.id === id))
      .filter((item): item is BomiItem => item !== undefined);
  };

  const handleOrderEditStart = (itemSlot: BomiSlot) => {
    setEditingOrder({
      slot: itemSlot,
      itemIds: getSlotItems(itemSlot).map(({ id }) => id),
    });
  };

  const handleItemMove = (index: number, offset: -1 | 1) => {
    if (!editingOrder) return;
    const itemIds = [...editingOrder.itemIds];
    const [movedId] = itemIds.splice(index, 1);
    itemIds.splice(index + offset, 0, movedId);
    setEditingOrder({ ...editingOrder, itemIds });
  };

  return (
    <>
      <SlotFilter role="group" aria-label="부위 필터">
        <SlotButton
          type="button"
          isActive={!slot}
          aria-pressed={!slot}
          onClick={() => handleFilterChange(undefined)}
        >
          전체
        </SlotButton>
        {slotsWithItems.map((itemSlot) => (
          <SlotButton
            key={itemSlot}
            type="button"
            isActive={slot === itemSlot}
            aria-pressed={slot === itemSlot}
            onClick={() => handleFilterChange(itemSlot)}
          >
            {BOMI_SLOT_LABELS[itemSlot]}
          </SlotButton>
        ))}
      </SlotFilter>
      <Table>
        <Thead>
          <tr>
            <Th>순서</Th>
            <Th>미리보기</Th>
            <Th>이름</Th>
            <Th>구분</Th>
            <Th>공개</Th>
            <Th>보유자</Th>
          </tr>
        </Thead>
        {shownSlots.map((itemSlot) => {
          const slotItems = getSlotItems(itemSlot);
          const isEditing = editingOrder?.slot === itemSlot;
          // 맨몸은 순서 변경 대상이 아니다
          const canReorder = itemSlot !== 'BODY' && slotItems.length > 1;

          return (
            <tbody key={itemSlot}>
              <SlotHeaderRow>
                <Td colSpan={TABLE_COLUMN_COUNT}>
                  <SlotHeader>
                    <SlotTitle>
                      {BOMI_SLOT_LABELS[itemSlot]} · {slotItems.length}개
                    </SlotTitle>
                    {canReorder &&
                      (isEditing ? (
                        <OrderActions>
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled={isSavingOrder}
                            onClick={() => setEditingOrder(null)}
                          >
                            취소
                          </Button>
                          <Button
                            size="sm"
                            disabled={isSavingOrder}
                            onClick={() => saveOrder(editingOrder)}
                          >
                            {isSavingOrder ? '저장 중...' : '순서 저장'}
                          </Button>
                        </OrderActions>
                      ) : (
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={editingOrder !== null}
                          onClick={() => handleOrderEditStart(itemSlot)}
                        >
                          순서 변경
                        </Button>
                      ))}
                  </SlotHeader>
                </Td>
              </SlotHeaderRow>
              {slotItems.map((item, index) => (
                <Tr key={item.id}>
                  <Td>
                    {isEditing ? (
                      <MoveButtons>
                        <MoveButton
                          type="button"
                          aria-label={`${item.name} 위로`}
                          disabled={index === 0 || isSavingOrder}
                          onClick={() => handleItemMove(index, -1)}
                        >
                          <FiChevronUp aria-hidden />
                        </MoveButton>
                        <OrderNumber>{index + 1}</OrderNumber>
                        <MoveButton
                          type="button"
                          aria-label={`${item.name} 아래로`}
                          disabled={
                            index === slotItems.length - 1 || isSavingOrder
                          }
                          onClick={() => handleItemMove(index, 1)}
                        >
                          <FiChevronDown aria-hidden />
                        </MoveButton>
                      </MoveButtons>
                    ) : (
                      <OrderNumber>{item.displayOrder}</OrderNumber>
                    )}
                  </Td>
                  <Td>
                    <BomiItemPreview
                      imageUrls={item.previewImageUrls}
                      slot={item.slot}
                      size={64}
                    />
                  </Td>
                  <Td>
                    <Link
                      to="/bomi/$itemId"
                      params={{ itemId: String(item.id) }}
                      search={{ page: 0 }}
                    >
                      <ItemName>{item.name}</ItemName>
                    </Link>
                  </Td>
                  <Td>
                    <Badges>
                      <Badge isSpecial={!item.isBasic}>
                        {item.isBasic ? '기본' : '특별'}
                      </Badge>
                      {item.isDefault && (
                        <Badge isSpecial={false}>디폴트 착용 아이템</Badge>
                      )}
                    </Badges>
                  </Td>
                  <Td>
                    <VisibilityBadge isVisible={item.isVisible}>
                      {item.isVisible ? '공개' : '비공개'}
                    </VisibilityBadge>
                  </Td>
                  <Td>{item.isBasic ? '전체 회원' : `${item.ownerCount}명`}</Td>
                </Tr>
              ))}
            </tbody>
          );
        })}
      </Table>
    </>
  );
};

export default BomiItemTable;

const SlotFilter = styled.div`
  margin-bottom: ${({ theme }) => theme.spacing.md};

  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  flex-wrap: wrap;
`;

const SlotButton = styled.button<{ isActive: boolean }>`
  padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.md};
  border: 1px solid
    ${({ isActive, theme }) =>
      isActive ? theme.colors.primary : theme.colors.gray300};
  border-radius: ${({ theme }) => theme.borderRadius.full};

  background-color: ${({ isActive, theme }) =>
    isActive ? theme.colors.primary : theme.colors.white};
  color: ${({ isActive, theme }) =>
    isActive ? theme.colors.white : theme.colors.gray700};
  font-size: ${({ theme }) => theme.fontSize.sm};

  cursor: pointer;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const Thead = styled.thead`
  background-color: ${({ theme }) => theme.colors.gray50};
`;

const Th = styled.th`
  padding: ${({ theme }) => theme.spacing.md};
  border-bottom: 1px solid ${({ theme }) => theme.colors.gray200};

  color: ${({ theme }) => theme.colors.gray700};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  font-size: ${({ theme }) => theme.fontSize.sm};
  text-align: left;
`;

const SlotHeaderRow = styled.tr`
  background-color: ${({ theme }) => theme.colors.gray50};
`;

const SlotHeader = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  align-items: center;
  justify-content: space-between;
`;

const SlotTitle = styled.span`
  color: ${({ theme }) => theme.colors.gray900};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
`;

const OrderActions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const MoveButtons = styled.div`
  display: inline-flex;
  gap: ${({ theme }) => theme.spacing.xs};
  flex-direction: column;
  align-items: center;
`;

const MoveButton = styled.button`
  padding: ${({ theme }) => theme.spacing.xs};
  border: 1px solid ${({ theme }) => theme.colors.gray300};
  border-radius: ${({ theme }) => theme.borderRadius.sm};

  display: inline-flex;

  background-color: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.gray700};

  cursor: pointer;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.4;
  }
`;

const OrderNumber = styled.span`
  color: ${({ theme }) => theme.colors.gray700};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
`;

const Badges = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.xs};
  flex-wrap: wrap;
`;

const VisibilityBadge = styled.span<{ isVisible: boolean }>`
  padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.sm};
  border: 1px solid
    ${({ isVisible, theme }) =>
      isVisible ? theme.colors.success : theme.colors.gray400};
  border-radius: ${({ theme }) => theme.borderRadius.full};

  color: ${({ isVisible, theme }) =>
    isVisible ? theme.colors.success : theme.colors.gray500};
  font-weight: ${({ theme }) => theme.fontWeight.medium};
  font-size: ${({ theme }) => theme.fontSize.xs};
`;

const Tr = styled.tr`
  &:hover {
    background-color: ${({ theme }) => theme.colors.gray50};
  }
`;

const Td = styled.td`
  padding: ${({ theme }) => theme.spacing.md};
  border-bottom: 1px solid ${({ theme }) => theme.colors.gray100};

  color: ${({ theme }) => theme.colors.gray700};
  font-size: ${({ theme }) => theme.fontSize.sm};
  vertical-align: middle;
`;

const ItemName = styled.span`
  color: ${({ theme }) => theme.colors.primary};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};

  &:hover {
    text-decoration: underline;
  }
`;

const Badge = styled.span<{ isSpecial: boolean }>`
  padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.sm};
  border-radius: ${({ theme }) => theme.borderRadius.full};

  background-color: ${({ isSpecial, theme }) =>
    isSpecial ? theme.colors.primary : theme.colors.gray200};
  color: ${({ isSpecial, theme }) =>
    isSpecial ? theme.colors.white : theme.colors.gray700};
  font-weight: ${({ theme }) => theme.fontWeight.medium};
  font-size: ${({ theme }) => theme.fontSize.xs};
`;
