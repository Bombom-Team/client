import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { createFileRoute, Outlet } from '@tanstack/react-router';
import MobileMainHeader from '@/components/Header/MobileMainHeader';
import PCHeader from '@/components/Header/PCHeader';
import {
  PC_CONTENT_MAX_WIDTH,
  PC_HORIZONTAL_PADDING,
} from '@/components/PageLayout/PageLayout.constants';
import BlogFooter from '@/pages/blog/components/BlogFooter';
import type { Device } from '@bombom/shared/ui-web';

export const Route = createFileRoute('/blog')({
  component: BlogLayout,
});

function BlogLayout() {
  const device = useDevice();

  return (
    <>
      {device === 'pc' ? <PCHeader activeNav="blog" /> : <MobileMainHeader />}
      <Main device={device}>
        <Outlet />
      </Main>
      <BlogFooter />
    </>
  );
}

const Main = styled.main<{ device: Device }>`
  width: 100%;
  min-height: 100dvh;
  max-width: ${({ device }) => {
    if (device === 'mobile') return '400px';
    return device === 'tablet'
      ? '760px'
      : `${PC_CONTENT_MAX_WIDTH + PC_HORIZONTAL_PADDING * 2}px`;
  }};
  margin: 0 auto;
  padding: ${({ device, theme }) => {
    if (device === 'mobile') {
      return `calc(${theme.heights.headerMobile} + ${theme.safeArea.top} + 32px) 20px 0`;
    }

    if (device === 'tablet') {
      return `calc(${theme.heights.headerMobile} + ${theme.safeArea.top} + 48px) 60px 0`;
    }

    return `calc(${theme.heights.headerPC} + 40px + ${PC_HORIZONTAL_PADDING}px) ${PC_HORIZONTAL_PADDING}px 0`;
  }};

  display: flex;
  flex-direction: column;

  word-break: keep-all;
`;
