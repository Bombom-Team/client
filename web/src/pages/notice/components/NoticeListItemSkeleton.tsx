import styled from '@emotion/styled';
import Skeleton from '@/components/Skeleton/Skeleton';

const NoticeListItemSkeleton = () => {
  return (
    <Container>
      <Skeleton width="56px" height="24px" />
      <Skeleton width="60%" height="20px" />
    </Container>
  );
};

export default NoticeListItemSkeleton;

const Container = styled.li`
  padding: 20px 24px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};

  display: flex;
  gap: 24px;
  align-items: center;

  grid-column: 1 / -1;
`;
