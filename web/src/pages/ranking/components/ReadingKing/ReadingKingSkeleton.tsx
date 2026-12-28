import styled from '@emotion/styled';
import Skeleton from '@/components/Skeleton/Skeleton';

const SKELETON_ROW_COUNT = 5;

// 시상대에 보이는 순서(2·1·3위)대로 봄이와 책이 차지하는 높이
const PODIUM_STAND_HEIGHTS = ['200px', '248px', '172px'];

const ReadingKingSkeleton = () => (
  <Container aria-busy="true">
    <PodiumArea>
      {PODIUM_STAND_HEIGHTS.map((height) => (
        <PodiumColumn key={height}>
          <Skeleton width="80%" height={height} borderRadius="20px" />
          <Skeleton width="72%" height="20px" />
          <Skeleton width="60%" height="20px" borderRadius="12px" />
        </PodiumColumn>
      ))}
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

// 시상대(Podium)와 같은 높이라 순위를 받은 뒤 목록이 밀리지 않는다.
// 봄이와 책은 px, 닉네임(2rem)과 읽은 수(1.1875rem)는 글자 크기를 따른다.
const PodiumArea = styled.div`
  height: calc(272px + 2rem + 1.1875rem);
  margin-bottom: 8px;

  display: grid;
  align-items: end;
  justify-content: center;

  grid-template-columns: minmax(0, 7.75rem) minmax(0, 8.5rem) minmax(0, 7.75rem);
`;

const PodiumColumn = styled.div`
  display: flex;
  gap: 8px;
  flex-direction: column;
  align-items: center;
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
