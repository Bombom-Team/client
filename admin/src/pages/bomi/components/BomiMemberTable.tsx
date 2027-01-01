import styled from '@emotion/styled';
import { useSuspenseQuery } from '@tanstack/react-query';
import BomiMemberRow from './BomiMemberRow';
import { bomiQueries } from '@/apis/bomi/bomi.query';
import Pagination from '@/components/Pagination';
import type { BomiGrantSearch } from '../types/bomiGrantSearch';

const PAGE_SIZE = 50;

interface BomiMemberTableProps {
  itemId: number;
  search: BomiGrantSearch;
  selectedIds: number[];
  onSelectedIdsChange: (selectedIds: number[]) => void;
  onPageChange: (page: number) => void;
}

const BomiMemberTable = ({
  itemId,
  search,
  selectedIds,
  onSelectedIdsChange,
  onPageChange,
}: BomiMemberTableProps) => {
  const { data } = useSuspenseQuery(
    bomiQueries.members({
      itemId,
      sort: search.sort,
      name: search.name,
      page: search.page,
      size: PAGE_SIZE,
    }),
  );

  // 이미 가진 회원은 고를 수 없다
  const selectableIds = data.content
    .filter(({ owned }) => !owned)
    .map(({ memberId }) => memberId);
  const isAllSelected =
    selectableIds.length > 0 &&
    selectableIds.every((id) => selectedIds.includes(id));

  const handleRowToggle = (memberId: number) => {
    onSelectedIdsChange(
      selectedIds.includes(memberId)
        ? selectedIds.filter((id) => id !== memberId)
        : [...selectedIds, memberId],
    );
  };

  const handleAllToggle = () => {
    onSelectedIdsChange(
      isAllSelected
        ? selectedIds.filter((id) => !selectableIds.includes(id))
        : [...new Set([...selectedIds, ...selectableIds])],
    );
  };

  if (data.totalElements === 0) {
    return <Message>조건에 맞는 회원이 없습니다.</Message>;
  }

  return (
    <>
      <Table>
        <Thead>
          <tr>
            <Th>
              <input
                type="checkbox"
                aria-label="이 페이지의 미보유 회원 모두 선택"
                checked={isAllSelected}
                disabled={selectableIds.length === 0}
                onChange={handleAllToggle}
              />
            </Th>
            <Th>회원 ID</Th>
            <Th>닉네임</Th>
            <Th>이메일</Th>
            <Th>메달</Th>
            <Th>최고 연속 읽기</Th>
            <Th>올해 읽은 수</Th>
            <Th>가입일</Th>
            <Th>보유</Th>
          </tr>
        </Thead>
        <tbody>
          {data.content.map((member) => (
            <BomiMemberRow
              key={member.memberId}
              member={member}
              isSelected={selectedIds.includes(member.memberId)}
              onToggle={handleRowToggle}
            />
          ))}
        </tbody>
      </Table>
      <Pagination
        currentPage={search.page}
        totalPages={data.totalPages}
        totalCount={data.totalElements}
        onPageChange={onPageChange}
        countUnitLabel="명"
      />
    </>
  );
};

export default BomiMemberTable;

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
