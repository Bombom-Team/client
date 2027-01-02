import { theme } from '@bombom/shared/theme';
import styled from '@emotion/styled';
import type { LucideIcon } from 'lucide-react';
import type { PropsWithChildren } from 'react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  // 권할 행동이 없어 제목만으로 충분한 화면은 생략한다
  description?: string;
}

const EmptyState = ({
  icon: Icon,
  title,
  description,
  children,
}: PropsWithChildren<EmptyStateProps>) => {
  return (
    <Container>
      <Icon
        size={36}
        strokeWidth={1.75}
        color={theme.colors.disabledText}
        aria-hidden
      />
      <Title>{title}</Title>
      {description && <Description>{description}</Description>}
      {children && <ActionWrapper>{children}</ActionWrapper>}
    </Container>
  );
};

export default EmptyState;

const Container = styled.section`
  width: 100%;
  padding: 64px 0;

  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  text-align: center;

  box-sizing: border-box;

  word-break: keep-all;
`;

const Title = styled.h2`
  margin-top: 16px;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t7Bold};
`;

const Description = styled.p`
  margin-top: 8px;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const ActionWrapper = styled.div`
  margin-top: 20px;
`;
