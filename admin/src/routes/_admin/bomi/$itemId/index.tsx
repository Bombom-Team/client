import styled from '@emotion/styled';
import { createFileRoute, Link } from '@tanstack/react-router';
import { Suspense, useCallback } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { FiArrowLeft } from 'react-icons/fi';
import { Layout } from '@/components/Layout';
import BomiItemOwnersSection from '@/pages/bomi/components/BomiItemOwnersSection';

export const Route = createFileRoute('/_admin/bomi/$itemId/')({
  validateSearch: (search: Record<string, unknown>) => ({
    page: Math.max(Number(search.page ?? 0) || 0, 0),
  }),
  component: BomiItemOwnersPage,
});

function BomiItemOwnersPage() {
  const { itemId } = Route.useParams();
  const { page } = Route.useSearch();
  const navigate = Route.useNavigate();

  const handlePageChange = useCallback(
    (nextPage: number, replace = false) => {
      navigate({ search: { page: nextPage }, replace });
    },
    [navigate],
  );

  return (
    <Layout title="봄이 아이템 보유자">
      <Container>
        <BackLink to="/bomi">
          <FiArrowLeft aria-hidden />
          아이템 목록
        </BackLink>
        <ErrorBoundary
          fallback={<Message>아이템을 불러오지 못했습니다.</Message>}
        >
          <Suspense fallback={<Message>불러오는 중...</Message>}>
            <BomiItemOwnersSection
              itemId={Number(itemId)}
              page={page}
              onPageChange={handlePageChange}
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

const BackLink = styled(Link)`
  display: inline-flex;
  gap: ${({ theme }) => theme.spacing.xs};
  align-items: center;
  align-self: flex-start;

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
