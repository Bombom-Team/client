import styled from '@emotion/styled';
import Skeleton from '@/components/Skeleton/Skeleton';

const SKELETON_ROW_COUNT = 8;

const LeagueMemberListSkeleton = () => (
  <Container aria-hidden="true">
    {Array.from({ length: SKELETON_ROW_COUNT }, (_, index) => (
      <Row key={index}>
        <Skeleton width="28px" height="20px" />
        <Skeleton width="32px" height="32px" borderRadius="50%" />
        <NameArea>
          <Skeleton width="40%" height="20px" />
        </NameArea>
        <Skeleton width="48px" height="20px" />
      </Row>
    ))}
  </Container>
);

export default LeagueMemberListSkeleton;

const Container = styled.div`
  display: flex;
  flex-direction: column;
`;

const Row = styled.div`
  min-height: 52px;
  padding: 4px 8px;

  display: flex;
  gap: 12px;
  align-items: center;
`;

const NameArea = styled.div`
  flex: 1;
`;
