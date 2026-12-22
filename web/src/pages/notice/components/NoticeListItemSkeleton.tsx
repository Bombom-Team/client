import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import Skeleton from '@/components/Skeleton/Skeleton';

// 실제 항목처럼 PC는 태그·제목 한 줄, 모바일은 태그 아래 제목 두 줄로 둔다
const NoticeListItemSkeleton = () => {
  const device = useDevice();
  const isMobile = device !== 'pc';

  return (
    <Container isMobile={isMobile}>
      <Skeleton width="68px" height="24px" />
      <Skeleton width={isMobile ? '80%' : '60%'} height="20px" />
    </Container>
  );
};

export default NoticeListItemSkeleton;

const Container = styled.li<{ isMobile: boolean }>`
  padding: ${({ isMobile }) => (isMobile ? '20px 16px' : '20px 24px')};
  border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};

  display: flex;
  gap: ${({ isMobile }) => (isMobile ? '8px' : '24px')};
  flex-direction: ${({ isMobile }) => (isMobile ? 'column' : 'row')};
  align-items: ${({ isMobile }) => (isMobile ? 'flex-start' : 'center')};

  grid-column: 1 / -1;
`;
