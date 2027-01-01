import styled from '@emotion/styled';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useRevokeBomiItemMutation } from '../hooks/useRevokeBomiItemMutation';
import { isBomiRequiredSlot } from '../utils/bomiLayers';
import { bomiQueries } from '@/apis/bomi/bomi.query';
import { Button } from '@/components/Button';
import Pagination from '@/components/Pagination';
import type { BomiSlot } from '@/apis/bomi/bomi.api';

const PAGE_SIZE = 20;

interface BomiOwnerTableProps {
  itemId: number;
  itemName: string;
  slot: BomiSlot;
  page: number;
  onPageChange: (page: number, replace?: boolean) => void;
}

const BomiOwnerTable = ({
  itemId,
  itemName,
  slot,
  page,
  onPageChange,
}: BomiOwnerTableProps) => {
  const { data } = useSuspenseQuery(
    bomiQueries.owners({ itemId, page, size: PAGE_SIZE }),
  );
  const {
    mutate: revoke,
    isPending: isRevoking,
    variables: revokingParams,
  } = useRevokeBomiItemMutation();
  // 마지막 페이지의 마지막 보유자를 회수하면 빈 페이지가 남아 마지막 페이지로 옮긴다
  const isPageOutOfRange = data.content.length === 0 && page > 0;

  useEffect(() => {
    if (isPageOutOfRange) {
      onPageChange(Math.max(data.totalPages - 1, 0), true);
    }
  }, [isPageOutOfRange, data.totalPages, onPageChange]);

  const handleRevokeClick = (memberId: number, nickname: string) => {
    const wearingNotice = isBomiRequiredSlot(slot)
      ? '착용 중이면 그 슬롯의 기본 아이템으로 갈아입힙니다.'
      : '착용 중이면 그 자리는 비워집니다.';
    const isConfirmed = confirm(
      `${nickname}님의 ${itemName}을(를) 회수할까요?\n${wearingNotice}`,
    );
    if (isConfirmed) revoke({ itemId, memberId });
  };

  if (data.totalElements === 0) {
    return <Message>아직 이 아이템을 가진 회원이 없습니다.</Message>;
  }

  return (
    <>
      <Table>
        <Thead>
          <tr>
            <Th>회원 ID</Th>
            <Th>닉네임</Th>
            <Th>이메일</Th>
            <Th>부여일</Th>
            <Th>착용</Th>
            <Th>관리</Th>
          </tr>
        </Thead>
        <tbody>
          {data.content.map((owner) => {
            const isRevokingThis =
              isRevoking && revokingParams?.memberId === owner.memberId;
            return (
              <Tr key={owner.memberId}>
                <Td>{owner.memberId}</Td>
                <Td>{owner.nickname}</Td>
                <Td>{owner.email}</Td>
                <Td>{new Date(owner.grantedAt).toLocaleString('ko-KR')}</Td>
                <Td>{owner.isEquipped ? '착용 중' : '-'}</Td>
                <Td>
                  <Button
                    size="sm"
                    variant="danger"
                    disabled={isRevokingThis}
                    onClick={() =>
                      handleRevokeClick(owner.memberId, owner.nickname)
                    }
                  >
                    {isRevokingThis ? '회수 중...' : '회수'}
                  </Button>
                </Td>
              </Tr>
            );
          })}
        </tbody>
      </Table>
      <Pagination
        currentPage={page}
        totalPages={data.totalPages}
        totalCount={data.totalElements}
        onPageChange={onPageChange}
        countUnitLabel="명"
      />
    </>
  );
};

export default BomiOwnerTable;

const Message = styled.p`
  padding: ${({ theme }) => theme.spacing.lg} 0;

  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.sm};
  text-align: center;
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
`;
