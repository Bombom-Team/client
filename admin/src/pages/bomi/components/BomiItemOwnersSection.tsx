import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { Suspense } from 'react';
import { FiUserPlus } from 'react-icons/fi';
import BomiItemSettings from './BomiItemSettings';
import BomiItemSummary from './BomiItemSummary';
import BomiOwnerTable from './BomiOwnerTable';
import BomiTableErrorBoundary from './BomiTableErrorBoundary';
import { useBomiItem } from '../hooks/useBomiItem';
import { Button } from '@/components/Button';

interface BomiItemOwnersSectionProps {
  itemId: number;
  page: number;
  onPageChange: (page: number, replace?: boolean) => void;
}

const BomiItemOwnersSection = ({
  itemId,
  page,
  onPageChange,
}: BomiItemOwnersSectionProps) => {
  const item = useBomiItem(itemId);

  if (!item) return <Message>없는 아이템입니다.</Message>;

  return (
    <Container>
      <Header>
        <BomiItemSummary item={item} />
        {!item.isBasic && (
          <Link
            to="/bomi/$itemId/grant"
            params={{ itemId: String(itemId) }}
            search={{ page: 0, sort: 'MEDAL_COUNT' }}
          >
            <Button as="span">
              <FiUserPlus aria-hidden />
              회원에게 부여
            </Button>
          </Link>
        )}
      </Header>
      <BomiItemSettings key={item.id} item={item} />
      {item.isBasic ? (
        <Message>
          기본 아이템은 모든 회원이 가지고 있어 보유자를 관리하지 않습니다.
        </Message>
      ) : (
        // 표만 다시 불러오게 해, 페이지를 넘기거나 실패해도 아이템 정보와 부여 버튼은 남긴다
        <BomiTableErrorBoundary
          resetKeys={[page]}
          message="보유자 목록을 불러오지 못했습니다."
        >
          <Suspense fallback={<Message>불러오는 중...</Message>}>
            <BomiOwnerTable
              itemId={itemId}
              itemName={item.name}
              slot={item.slot}
              page={page}
              onPageChange={onPageChange}
            />
          </Suspense>
        </BomiTableErrorBoundary>
      )}
    </Container>
  );
};

export default BomiItemOwnersSection;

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

const Message = styled.p`
  padding: ${({ theme }) => theme.spacing.lg} 0;

  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.sm};
  text-align: center;
`;
