import styled from '@emotion/styled';
import Skeleton from '@/components/Skeleton/Skeleton';

const SKELETON_ROW_COUNT = 5;

const ReadingKingSkeleton = () => (
  <Container aria-busy="true">
    <PodiumArea>
      <Skeleton width="100%" height="148px" borderRadius="20px" />
      <Skeleton width="100%" height="184px" borderRadius="20px" />
      <Skeleton width="100%" height="148px" borderRadius="20px" />
    </PodiumArea>
    {Array.from({ length: SKELETON_ROW_COUNT }, (_, index) => (
      <Row key={index}>
        <Skeleton width="28px" height="20px" />
        <TextArea>
          <Skeleton width="40%" height="20px" />
          <Skeleton width="28%" height="16px" />
        </TextArea>
      </Row>
    ))}
  </Container>
);

export default ReadingKingSkeleton;

const Container = styled.div`
  display: flex;
  flex-direction: column;
`;

const PodiumArea = styled.div`
  padding: 20px 0 8px;

  display: grid;
  gap: 8px;
  align-items: end;

  grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr) minmax(0, 1fr);
`;

const Row = styled.div`
  min-height: 60px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};

  display: flex;
  gap: 12px;
  align-items: center;
`;

const TextArea = styled.div`
  display: flex;
  gap: 4px;
  flex: 1;
  flex-direction: column;
`;
