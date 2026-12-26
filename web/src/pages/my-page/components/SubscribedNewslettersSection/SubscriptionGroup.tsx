import styled from '@emotion/styled';
import { useId } from 'react';
import type { PropsWithChildren } from 'react';

interface SubscriptionGroupProps {
  title: string;
  count: number;
}

// 묶음은 모두 같은 모양으로 두고, 처리가 필요한 줄은 맨 위 묶음과 줄의 버튼으로만 드러낸다
const SubscriptionGroup = ({
  title,
  count,
  children,
}: PropsWithChildren<SubscriptionGroupProps>) => {
  const titleId = useId();

  return (
    <Container aria-labelledby={titleId}>
      <Title id={titleId}>
        {title}
        <Count>{count}</Count>
      </Title>
      <NewsletterList>{children}</NewsletterList>
    </Container>
  );
};

export default SubscriptionGroup;

const Container = styled.section`
  display: flex;
  gap: 4px;
  flex-direction: column;
`;

const Title = styled.h3`
  display: flex;
  gap: 4px;
  align-items: center;

  color: ${({ theme }) => theme.colors.textSecondary};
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
