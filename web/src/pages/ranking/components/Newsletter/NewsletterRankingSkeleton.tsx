import styled from '@emotion/styled';
import Skeleton from '@/components/Skeleton/Skeleton';

const SKELETON_ROW_COUNT = 8;

const NewsletterRankingSkeleton = () => (
  <Container aria-busy="true">
    {Array.from({ length: SKELETON_ROW_COUNT }, (_, index) => (
      <Row key={index}>
        <Skeleton width="28px" height="20px" />
        <Skeleton width="44px" height="44px" borderRadius="12px" />
        <TextArea>
          <Skeleton width="50%" height="20px" />
          <Skeleton width="24%" height="16px" />
        </TextArea>
        <Skeleton width="52px" height="32px" borderRadius="16px" />
      </Row>
    ))}
  </Container>
);

export default NewsletterRankingSkeleton;

const Container = styled.div`
  display: flex;
  flex-direction: column;
`;

const Row = styled.div`
  min-height: 60px;
  padding: 8px 0;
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
