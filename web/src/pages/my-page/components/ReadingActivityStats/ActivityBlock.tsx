import styled from '@emotion/styled';
import type { PropsWithChildren, ReactNode } from 'react';

interface ActivityBlockProps {
  title: ReactNode;
  action?: ReactNode;
}

const ActivityBlock = ({
  title,
  action,
  children,
}: PropsWithChildren<ActivityBlockProps>) => {
  return (
    <Container>
      <Header>
        <Title>{title}</Title>
        {action}
      </Header>
      {children}
    </Container>
  );
};

export default ActivityBlock;

const Container = styled.section`
  min-width: 0;

  display: flex;
  gap: 12px;
  flex-direction: column;
`;

const Header = styled.div`
  min-height: 24px;

  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
`;

const Title = styled.h3`
  margin: 0;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t7Bold};
`;
