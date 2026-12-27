import styled from '@emotion/styled';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import BomiItemPreview from './BomiItemPreview';
import { BOMI_SLOT_LABELS, BOMI_SLOTS } from '../constants/bomi';
import { bomiQueries } from '@/apis/bomi/bomi.query';
import type { BomiSlot } from '@/apis/bomi/bomi.api';

interface BomiItemTableProps {
  // 없으면 전체 부위
  slot?: BomiSlot;
  onSlotChange: (slot?: BomiSlot) => void;
}

const BomiItemTable = ({ slot, onSlotChange }: BomiItemTableProps) => {
  const { data: items } = useSuspenseQuery(bomiQueries.items());
  // 아이템이 있는 부위만 필터로 보여 준다
  const slotsWithItems = BOMI_SLOTS.filter((itemSlot) =>
    items.some((item) => item.slot === itemSlot),
  );
  // 운영자가 다루는 특별 아이템을 먼저 보여 준다
  const sortedItems = items
    .filter((item) => !slot || item.slot === slot)
    .sort((a, b) => Number(a.isBasic) - Number(b.isBasic));

  return (
    <>
      <SlotFilter role="group" aria-label="부위 필터">
        <SlotButton
          type="button"
          isActive={!slot}
          aria-pressed={!slot}
          onClick={() => onSlotChange(undefined)}
        >
          전체
        </SlotButton>
        {slotsWithItems.map((itemSlot) => (
          <SlotButton
            key={itemSlot}
            type="button"
            isActive={slot === itemSlot}
            aria-pressed={slot === itemSlot}
            onClick={() => onSlotChange(itemSlot)}
          >
            {BOMI_SLOT_LABELS[itemSlot]}
          </SlotButton>
        ))}
      </SlotFilter>
      <Table>
        <Thead>
          <tr>
            <Th>미리보기</Th>
            <Th>이름</Th>
            <Th>부위</Th>
            <Th>구분</Th>
            <Th>보유자</Th>
          </tr>
        </Thead>
        <tbody>
          {sortedItems.map((item) => (
            <Tr key={item.id}>
              <Td>
                <BomiItemPreview
                  imageUrls={item.previewImageUrls}
                  slot={item.slot}
                  size={64}
                />
              </Td>
              <Td>
                {item.isBasic ? (
                  item.name
                ) : (
                  <Link
                    to="/bomi/$itemId"
                    params={{ itemId: String(item.id) }}
                    search={{ page: 0 }}
                  >
                    <ItemName>{item.name}</ItemName>
                  </Link>
                )}
              </Td>
              <Td>{BOMI_SLOT_LABELS[item.slot]}</Td>
              <Td>
                <Badge isSpecial={!item.isBasic}>
                  {item.isBasic ? '기본' : '특별'}
                </Badge>
              </Td>
              <Td>{item.isBasic ? '전체 회원' : `${item.ownerCount}명`}</Td>
            </Tr>
          ))}
        </tbody>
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
