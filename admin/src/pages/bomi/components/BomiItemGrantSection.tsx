import styled from '@emotion/styled';
import { Suspense, useEffect, useState } from 'react';
import { FiSearch } from 'react-icons/fi';
import BomiItemSummary from './BomiItemSummary';
import BomiMemberTable from './BomiMemberTable';
import BomiTableErrorBoundary from './BomiTableErrorBoundary';
import {
  BOMI_MEMBER_SORT_OPTIONS,
  MAX_GRANT_MEMBER_COUNT,
} from '../constants/bomi';
import { useBomiItem } from '../hooks/useBomiItem';
import { useGrantBomiItemMutation } from '../hooks/useGrantBomiItemMutation';
import { isBomiMemberSort } from '../utils/bomiMemberSort';
import { Button } from '@/components/Button';
import type { BomiGrantSearch } from '../types/bomiGrantSearch';
import type { BomiMemberSort } from '@/apis/bomi/bomi.api';

const SEARCH_DEBOUNCE_DELAY = 300;

interface BomiItemGrantSectionProps {
  itemId: number;
  search: BomiGrantSearch;
  onSearchChange: (search: BomiGrantSearch, replace?: boolean) => void;
}

const BomiItemGrantSection = ({
  itemId,
  search,
  onSearchChange,
}: BomiItemGrantSectionProps) => {
  const item = useBomiItem(itemId);
  const [searchInput, setSearchInput] = useState(search.name ?? '');
  // 페이지·정렬·검색을 바꿔도 고른 회원은 유지한다
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const { mutate: grant, isPending: isGranting } = useGrantBomiItemMutation({
    onGranted: () => setSelectedIds([]),
  });

  // 뒤로가기 등으로 URL의 검색어가 바뀌면 입력창도 맞춘다
  useEffect(() => {
    setSearchInput(search.name ?? '');
  }, [search.name]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const name = searchInput.trim() ? searchInput : undefined;
      if (name === search.name) return;
      onSearchChange({ ...search, name, page: 0 }, true);
    }, SEARCH_DEBOUNCE_DELAY);

    return () => window.clearTimeout(timer);
  }, [onSearchChange, search, searchInput]);

  if (!item) return <Message>없는 아이템입니다.</Message>;
  if (item.isBasic) {
    return (
      <Message>
        기본 아이템은 모든 회원이 가지고 있어 부여할 수 없습니다.
      </Message>
    );
  }

  const isOverLimit = selectedIds.length > MAX_GRANT_MEMBER_COUNT;

  const handleSortChange = (sort: BomiMemberSort) => {
    onSearchChange({ ...search, sort, page: 0 });
  };

  const handleGrantClick = () => {
    if (
      !confirm(
        `선택한 ${selectedIds.length}명에게 ${item.name}을(를) 부여할까요?`,
      )
    ) {
      return;
    }
    grant({ itemId, memberIds: selectedIds });
  };

  return (
    <Container>
      <Header>
        <BomiItemSummary item={item} />
        <GrantAction>
          <Button
            disabled={selectedIds.length === 0 || isOverLimit || isGranting}
            onClick={handleGrantClick}
          >
            {isGranting
              ? '부여 중...'
              : `선택한 ${selectedIds.length}명에게 부여`}
          </Button>
          {isOverLimit && (
            <LimitNotice role="alert">
              한 번에 {MAX_GRANT_MEMBER_COUNT}명까지 부여할 수 있습니다.
            </LimitNotice>
          )}
        </GrantAction>
      </Header>

      <Toolbar>
        <SearchBar>
          <FiSearch size={20} aria-hidden />
          <SearchInput
            type="search"
            aria-label="닉네임 검색"
            placeholder="닉네임으로 검색..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </SearchBar>
        <SortSelect
          aria-label="정렬"
          value={search.sort}
          onChange={(e) => {
            if (isBomiMemberSort(e.target.value)) {
              handleSortChange(e.target.value);
            }
          }}
        >
          {BOMI_MEMBER_SORT_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SortSelect>
      </Toolbar>

      {/* 표만 다시 불러오게 해, 조회에 실패해도 검색·정렬과 고른 회원은 남긴다 */}
      <BomiTableErrorBoundary
        resetKeys={[search.page, search.sort, search.name]}
        message="회원 목록을 불러오지 못했습니다."
      >
        <Suspense fallback={<Message>불러오는 중...</Message>}>
          <BomiMemberTable
            itemId={itemId}
            search={search}
            selectedIds={selectedIds}
            onSelectedIdsChange={setSelectedIds}
            onPageChange={(page) => onSearchChange({ ...search, page })}
          />
        </Suspense>
      </BomiTableErrorBoundary>
    </Container>
  );
};

export default BomiItemGrantSection;

const Container = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.lg};
  flex-direction: column;
`;

const Header = styled.div`
  padding-bottom: ${({ theme }) => theme.spacing.lg};
  border-bottom: 1px solid ${({ theme }) => theme.colors.gray200};

  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const GrantAction = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.xs};
  flex-direction: column;
  align-items: flex-end;
`;

const LimitNotice = styled.p`
  color: ${({ theme }) => theme.colors.error};
  font-size: ${({ theme }) => theme.fontSize.xs};
`;

const Toolbar = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.md};
  align-items: center;
  justify-content: space-between;
`;

const SearchBar = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.md};
  flex: 1;
  align-items: center;
`;

const SearchInput = styled.input`
  max-width: 400px;
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  border: 1px solid ${({ theme }) => theme.colors.gray300};
  border-radius: ${({ theme }) => theme.borderRadius.md};

  flex: 1;

  font-size: ${({ theme }) => theme.fontSize.base};

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const SortSelect = styled.select`
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  border: 1px solid ${({ theme }) => theme.colors.gray300};
  border-radius: ${({ theme }) => theme.borderRadius.md};

  font-size: ${({ theme }) => theme.fontSize.sm};
`;

const Message = styled.p`
  padding: ${({ theme }) => theme.spacing.lg} 0;

  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.sm};
  text-align: center;
`;
