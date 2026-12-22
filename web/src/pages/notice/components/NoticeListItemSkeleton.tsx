import styled from '@emotion/styled';
import Skeleton from '@/components/Skeleton/Skeleton';

const NoticeListItemSkeleton = () => {
  return (
    <Container>
      <Skeleton width="48px" height="16px" />
      <Skeleton width="70%" height="22px" />
      <Skeleton width="100%" height="20px" />
    </Container>
  );
};

export default NoticeListItemSkeleton;

const Container = styled.li`
  padding: 24px 16px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};

  display: flex;
  gap: 8px;
  flex-direction: column;
`;
