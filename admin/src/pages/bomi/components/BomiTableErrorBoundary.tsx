import styled from '@emotion/styled';
import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { ErrorBoundary } from 'react-error-boundary';
import { Button } from '@/components/Button';
import type { PropsWithChildren } from 'react';

interface BomiTableErrorBoundaryProps {
  message: string;
  // 바뀌면 실패한 표를 다시 그린다(페이지·정렬·검색어 등)
  resetKeys: unknown[];
}

// 표 조회가 실패해도 위쪽 검색·정렬·선택은 남기고, 표만 다시 시도할 수 있게 한다.
// QueryErrorResetBoundary가 없으면 같은 쿼리로 다시 그려도 캐시된 에러를 그대로 던진다.
const BomiTableErrorBoundary = ({
  message,
  resetKeys,
  children,
}: PropsWithChildren<BomiTableErrorBoundaryProps>) => {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ErrorBoundary
          resetKeys={resetKeys}
          onReset={reset}
          fallbackRender={({ resetErrorBoundary }) => (
            <Container role="alert">
              <Message>{message}</Message>
              <Button
                size="sm"
                variant="secondary"
                onClick={resetErrorBoundary}
              >
                다시 시도
              </Button>
            </Container>
          )}
        >
          {children}
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
};

export default BomiTableErrorBoundary;

const Container = styled.div`
  padding: ${({ theme }) => theme.spacing.lg} 0;

  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  flex-direction: column;
  align-items: center;
`;

const Message = styled.p`
  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.sm};
`;
