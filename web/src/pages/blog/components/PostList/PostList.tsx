import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import MobilePostList from './MobilePostList';
import PCPostList from './PCPostList';
import type { Device } from '@bombom/shared/ui-web';

const PostList = () => {
  const device = useDevice();

  if (device === 'mobile') {
    return <MobilePostList />;
  }

  return <PCPostList />;
};

export default PostList;

export const CardWrapper = styled.section<{ device: Device }>`
  margin-top: ${({ device }) => {
    if (device === 'pc') return '24px';
    return device === 'mobile' ? '56px' : '80px';
  }};

  display: grid;
  gap: ${({ device }) => (device === 'mobile' ? '40px' : '64px 40px')};

  grid-template-columns: ${({ device }) => {
    if (device === 'pc') return 'repeat(3, minmax(0, 1fr))';
    if (device === 'tablet') return 'repeat(2, minmax(0, 1fr))';
    return '1fr';
  }};
`;
