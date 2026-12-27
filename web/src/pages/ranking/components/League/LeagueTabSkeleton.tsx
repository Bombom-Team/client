import styled from '@emotion/styled';
import LeagueMemberListSkeleton from './LeagueMemberListSkeleton';
import Skeleton from '@/components/Skeleton/Skeleton';

const LeagueTabSkeleton = () => (
  <Container aria-busy="true">
    <StageArea>
      <Skeleton width="68px" height="68px" borderRadius="20px" />
      <Skeleton width="160px" height="28px" />
      <Skeleton width="268px" height="36px" borderRadius="20px" />
    </StageArea>
    <LeagueMemberListSkeleton />
  </Container>
);

export default LeagueTabSkeleton;

const Container = styled.div`
  display: flex;
  gap: 24px;
  flex-direction: column;
`;

const StageArea = styled.div`
  padding: 28px 0 20px;

  display: flex;
  gap: 12px;
  flex-direction: column;
  align-items: center;
`;
