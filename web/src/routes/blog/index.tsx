import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { createFileRoute } from '@tanstack/react-router';
import { t } from 'i18next';
import { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import PageTitle from '@/components/PageTitle/PageTitle';
import PostList from '@/pages/blog/components/PostList/PostList';
import PostListSkeleton from '@/pages/blog/components/PostList/PostListSkeleton';
import type { Device } from '@bombom/shared/ui-web';
import PenIcon from '#/assets/svg/pen-line.svg';

export const Route = createFileRoute('/blog/')({
  head: () => ({
    meta: [
      { name: 'robots', content: 'index, follow' },
      { title: t('meta.title.blog') },
      {
        name: 'description',
        content: '봄봄 블로그 - 뉴스레터 정보를 한 눈에',
      },
      { property: 'og:title', content: '봄봄 | 블로그' },
      {
        property: 'og:description',
        content: '봄봄 블로그 - 뉴스레터 정보를 한 눈에',
      },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: 'https://www.bombom.news/blog' },
      {
        property: 'og:image',
        content: 'https://www.bombom.news/assets/png/og-image.png',
      },
      { property: 'og:image:alt', content: '봄봄 로고' },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: '봄봄 | 블로그' },
      {
        name: 'twitter:description',
        content: '봄봄 블로그 - 뉴스레터 정보를 한 눈에',
      },
      {
        name: 'twitter:image',
        content: 'https://www.bombom.news/assets/png/og-image.png',
      },
      { name: 'twitter:image:alt', content: '봄봄 로고' },
    ],
    links: [{ rel: 'canonical', href: 'https://www.bombom.news/blog' }],
  }),
  component: Blog,
});

function Blog() {
  const { t } = useTranslation();
  const device = useDevice();

  return (
    <Container device={device}>
      {device === 'pc' ? (
        <PageTitle icon={PenIcon}>{t('blog.title')}</PageTitle>
      ) : (
        <ScreenReaderTitle>{t('blog.title')}</ScreenReaderTitle>
      )}
      <Suspense fallback={<PostListSkeleton />}>
        <PostList />
      </Suspense>
    </Container>
  );
}

const Container = styled.div<{ device: Device }>`
  padding-bottom: ${({ device }) => (device === 'mobile' ? '80px' : '100px')};
`;

// 모바일·태블릿 화면에는 제목이 없어 검색엔진과 스크린리더에만 페이지 제목을 알립니다.
const ScreenReaderTitle = styled.h1`
  overflow: hidden;
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;

  white-space: nowrap;

  clip: rect(0, 0, 0, 0);
`;
