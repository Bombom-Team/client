import styled from '@emotion/styled';
import { createFileRoute, Link } from '@tanstack/react-router';
import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { FiArrowLeft } from 'react-icons/fi';
import { Layout } from '@/components/Layout';
import BomiItemCreateForm from '@/pages/bomi/components/BomiItemCreateForm';

export const Route = createFileRoute('/_admin/bomi/new')({
  component: BomiItemCreatePage,
});

function BomiItemCreatePage() {
  return (
    <Layout title="봄이 아이템 추가">
      <Container>
        <BackLink to="/bomi">
          <FiArrowLeft aria-hidden />
          아이템 목록
        </BackLink>
        <Title>봄이 아이템 추가</Title>
        <ErrorBoundary
          fallback={<Message>아이템 목록을 불러오지 못했습니다.</Message>}
        >
          <Suspense fallback={<Message>불러오는 중...</Message>}>
            <BomiItemCreateForm />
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

const Title = styled.h3`
  color: ${({ theme }) => theme.colors.gray900};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  font-size: ${({ theme }) => theme.fontSize.xl};
`;

const Message = styled.p`
  padding: ${({ theme }) => theme.spacing.lg} 0;

  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.sm};
  text-align: center;
`;
