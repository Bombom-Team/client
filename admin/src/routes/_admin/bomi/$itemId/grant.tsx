import styled from '@emotion/styled';
import { createFileRoute, Link } from '@tanstack/react-router';
import { Suspense, useCallback } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { FiArrowLeft } from 'react-icons/fi';
import { Layout } from '@/components/Layout';
import BomiItemGrantSection from '@/pages/bomi/components/BomiItemGrantSection';
import { isBomiMemberSort } from '@/pages/bomi/utils/bomiMemberSort';
import type { BomiGrantSearch } from '@/pages/bomi/types/bomiGrantSearch';

export const Route = createFileRoute('/_admin/bomi/$itemId/grant')({
  validateSearch: (search: Record<string, unknown>): BomiGrantSearch => ({
    page: Math.max(Number(search.page ?? 0) || 0, 0),
    sort: isBomiMemberSort(search.sort) ? search.sort : 'MEDAL_COUNT',
    name:
      typeof search.name === 'string' && search.name.trim()
        ? search.name
        : undefined,
  }),
  component: BomiItemGrantPage,
});

function BomiItemGrantPage() {
  const { itemId } = Route.useParams();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const handleSearchChange = useCallback(
    (nextSearch: BomiGrantSearch, replace = false) => {
      navigate({ search: nextSearch, replace });
    },
    [navigate],
  );

  return (
    <Layout title="봄이 아이템 부여">
      <Container>
        <Link to="/bomi/$itemId" params={{ itemId }} search={{ page: 0 }}>
          <BackText>
            <FiArrowLeft aria-hidden />
            보유자 목록
          </BackText>
        </Link>
        <ErrorBoundary
          fallback={<Message>아이템을 불러오지 못했습니다.</Message>}
        >
          <Suspense fallback={<Message>불러오는 중...</Message>}>
            <BomiItemGrantSection
              itemId={Number(itemId)}
              search={search}
              onSearchChange={handleSearchChange}
            />
          </Suspense>
        </ErrorBoundary>
      </Container>
    </Layout>
  );
}

const Container = styled.div`
  padding: ${({ theme }) => theme.spacing.lg};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  box-shadow: ${({ theme }) => theme.shadows.sm};

  display: flex;
  gap: ${({ theme }) => theme.spacing.lg};
  flex-direction: column;

  background-color: ${({ theme }) => theme.colors.white};
`;

const BackText = styled.span`
  display: inline-flex;
  gap: ${({ theme }) => theme.spacing.xs};
  align-items: center;

  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.sm};

  &:hover {
    color: ${({ theme }) => theme.colors.gray900};
  }
`;

const Message = styled.p`
  padding: ${({ theme }) => theme.spacing.lg} 0;

  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.sm};
  text-align: center;
`;
