import styled from '@emotion/styled';
import { useId } from 'react';
import type { PropsWithChildren } from 'react';

interface SubscriptionGroupProps {
  title: string;
  count: number;
  // 사용자가 직접 처리해야 하는 묶음은 배경과 제목 색으로 먼저 보이게 한다
  isAttention?: boolean;
}

const SubscriptionGroup = ({
  title,
  count,
  isAttention = false,
  children,
}: PropsWithChildren<SubscriptionGroupProps>) => {
  const titleId = useId();

  return (
    <Container aria-labelledby={titleId} isAttention={isAttention}>
      <Title id={titleId} isAttention={isAttention}>
        {title}
        <Count>{count}</Count>
      </Title>
      <NewsletterList>{children}</NewsletterList>
    </Container>
  );
};

export default SubscriptionGroup;

const Container = styled.section<{ isAttention: boolean }>`
  padding: ${({ isAttention }) => (isAttention ? '12px 16px 0' : '0')};
  border-radius: 12px;

  display: flex;
  gap: 4px;
  flex-direction: column;

  background-color: ${({ isAttention, theme }) =>
    isAttention ? theme.colors.primaryInfo : 'transparent'};
`;

const Title = styled.h3<{ isAttention: boolean }>`
  display: flex;
  gap: 4px;
  align-items: center;

  color: ${({ isAttention, theme }) =>
    isAttention ? theme.colors.primaryDark : theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4SemiBold};
`;

const Count = styled.span`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t4Regular};
`;

const NewsletterList = styled.ul`
  display: flex;
  flex-direction: column;
`;
