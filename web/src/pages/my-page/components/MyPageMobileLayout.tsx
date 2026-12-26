import styled from '@emotion/styled';
import { Outlet } from '@tanstack/react-router';

const MyPageMobileLayout = () => {
  return (
    <Container>
      <Outlet />
    </Container>
  );
};

export default MyPageMobileLayout;

const Container = styled.div`
  width: 100%;

  display: flex;
  flex-direction: column;
`;
