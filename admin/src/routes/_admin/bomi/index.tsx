import styled from '@emotion/styled';
import { createFileRoute, Link } from '@tanstack/react-router';
import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { FiPlus } from 'react-icons/fi';
import { Button } from '@/components/Button';
import { Layout } from '@/components/Layout';
import BomiItemTable from '@/pages/bomi/components/BomiItemTable';
import { BOMI_SLOTS } from '@/pages/bomi/constants/bomi';
import type { BomiSlot } from '@/apis/bomi/bomi.api';

export const Route = createFileRoute('/_admin/bomi/')({
  validateSearch: (search: Record<string, unknown>): { slot?: BomiSlot } => ({
    slot: BOMI_SLOTS.find((slot) => slot === search.slot),
  }),
  component: BomiItemsPage,
});

function BomiItemsPage() {
  const { slot } = Route.useSearch();
  const navigate = Route.useNavigate();

  const handleSlotChange = (nextSlot?: BomiSlot) => {
    navigate({ search: { slot: nextSlot }, replace: true });
  };

  return (
    <Layout title="봄이 아이템">
      <Container>
        <Header>
          <TitleRow>
            <Title>봄이 아이템</Title>
            <Link to="/bomi/new">
              <Button as="span">
                <FiPlus aria-hidden />
                아이템 추가
              </Button>
            </Link>
          </TitleRow>
          <Description>
            아이템을 눌러 이름과 공개 여부를 바꾸고, 특별 아이템은 보유자를
            관리합니다. 기본 아이템은 모든 회원이 가지고 있어 부여 대상이
            아닙니다. 슬롯별 순서는 꾸미기 화면에 보이는 순서입니다.
          </Description>
        </Header>
        <ErrorBoundary
          fallback={<Message>아이템 목록을 불러오지 못했습니다.</Message>}
        >
          <Suspense fallback={<Message>불러오는 중...</Message>}>
            <BomiItemTable slot={slot} onSlotChange={handleSlotChange} />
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

  background-color: ${({ theme }) => theme.colors.white};
`;

const Header = styled.div`
  margin-bottom: ${({ theme }) => theme.spacing.lg};
  padding-bottom: ${({ theme }) => theme.spacing.lg};
  border-bottom: 1px solid ${({ theme }) => theme.colors.gray200};

  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  flex-direction: column;
`;

const TitleRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Title = styled.h3`
  color: ${({ theme }) => theme.colors.gray900};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  font-size: ${({ theme }) => theme.fontSize.xl};
`;

const Description = styled.p`
  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.sm};
`;

const Message = styled.p`
  padding: ${({ theme }) => theme.spacing.lg} 0;

  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.sm};
  text-align: center;
`;
