import { Button, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { createFileRoute, redirect, useRouter } from '@tanstack/react-router';
import { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { queries } from '@/apis/queries';
import { PC_HORIZONTAL_PADDING } from '@/components/PageLayout/PageLayout.constants';
import ProgressBar from '@/components/ProgressBar/ProgressBar';
import useScrollProgress from '@/hooks/useScrollProgress';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import FloatingPostPanel from '@/pages/blog/components/PostDetail/FloatingPostPanel';
import PostDetail from '@/pages/blog/components/PostDetail/PostDetail';
import PostDetailSkeleton from '@/pages/blog/components/PostDetail/PostDetailSkeleton';
import ShareButton from '@/pages/blog/components/PostDetail/ShareButton';
import {
  createBlogPostingSchema,
  getPublishedTime,
} from '@/pages/blog/utils/seo';
import { getPlainText } from '@/pages/blog/utils/tiptap';
import { throwNotFoundForApiError } from '@/utils/routeError';
import { createSlug, getBlogPostUrl } from '@/utils/url';
import type { Device } from '@bombom/shared/ui-web';

export const Route = createFileRoute('/blog/post/$postId/$title')({
  loader: async ({ context, params }) => {
    const postId = Number(params.postId);
    let post;

    try {
      post = await context.queryClient.ensureQueryData(
        queries.blogPostDetail({
          postId,
        }),
      );
    } catch (error) {
      return throwNotFoundForApiError(error, [400, 404]);
    }

    const slug = createSlug(post.title, params.postId);

    if (params.title !== slug) {
      throw redirect({
        to: '/blog/post/$postId/$title',
        params: { postId: params.postId, title: slug },
        search: true,
        replace: true,
      });
    }

    return { post };
  },
  head: ({ loaderData, match, params }) => {
    // 불러오는 중이거나 일시적인 서버 오류일 때 색인에서 빠지지 않도록 없는 글에만 noindex를 넣습니다.
    if (match.status === 'notFound') {
      return { meta: [{ name: 'robots', content: 'noindex' }] };
    }

    const post = loaderData?.post;

    if (!post) return { meta: [] };

    const description = getPlainText(post.content).slice(0, 160);
    const url = getBlogPostUrl(params.postId, post.title);
    const schemaJson = createBlogPostingSchema(post, url);

    return {
      meta: [
        { title: post.title },
        { name: 'description', content: description },
        { name: 'robots', content: 'index, follow' },
        { property: 'og:title', content: post.title },
        { property: 'og:description', content: description },
        ...(post.thumbnailImageUrl
          ? [
              { property: 'og:image', content: post.thumbnailImageUrl },
              { property: 'og:image:alt', content: post.title },
            ]
          : []),
        { property: 'og:type', content: 'article' },
        { property: 'og:url', content: url },
        {
          property: 'article:published_time',
          content: getPublishedTime(post.publishedAt),
        },
        ...post.hashTags.map((tag) => ({
          property: 'article:tag',
          content: tag,
        })),
        {
          name: 'twitter:card',
          content: post.thumbnailImageUrl ? 'summary_large_image' : 'summary',
        },
        { name: 'twitter:title', content: post.title },
        { name: 'twitter:description', content: description },
        ...(post.thumbnailImageUrl
          ? [
              { name: 'twitter:image', content: post.thumbnailImageUrl },
              { name: 'twitter:image:alt', content: post.title },
            ]
          : []),
      ],
      links: [
        {
          rel: 'canonical',
          href: url,
        },
      ],
      scripts: [
        {
          type: 'application/ld+json',
          children: schemaJson,
        },
      ],
    };
  },
  pendingComponent: PostDetailSkeleton,
  component: PostDetailPage,
});

const PostDetailContent = () => {
  const { t } = useTranslation();
  const { post } = Route.useLoaderData();
  useTrackedView(
    'blog_post_viewed',
    { post_id: Number(Route.useParams().postId) },
    !!post,
  );
  const navigate = useRouter().navigate;
  const device = useDevice();
  const { progressPercentage } = useScrollProgress();

  const goToPostList = () => {
    navigate({ to: '/blog' });
  };

  return (
    <>
      <PostProgressBar
        rate={progressPercentage}
        transition={false}
        variant="rectangular"
        device={device}
      />
      <ContentWrapper device={device}>
        <ContentLayoutWrapper device={device}>
          {device === 'pc' && (
            <ActionRail>
              <FloatingPostPanel />
            </ActionRail>
          )}

          <Article device={device}>
            <GoToListButton
              variant="transparent"
              onClick={goToPostList}
              device={device}
            >
              {t('blog.backToList')}
            </GoToListButton>

            <PostDetail post={post} />

            {device !== 'pc' && (
              <ShareRow>
                <ShareButton />
              </ShareRow>
            )}
          </Article>
        </ContentLayoutWrapper>
      </ContentWrapper>
    </>
  );
};

function PostDetailPage() {
  return (
    <Suspense fallback={<PostDetailSkeleton />}>
      <PostDetailContent />
    </Suspense>
  );
}

const ContentWrapper = styled.div<{ device: Device }>`
  padding-bottom: ${({ device }) => (device === 'mobile' ? '80px' : '120px')};
`;

const PostProgressBar = styled(ProgressBar)<{ device: Device }>`
  position: sticky;
  top: ${({ device, theme }) =>
    device === 'pc'
      ? `calc(${theme.heights.headerPC} + 40px)`
      : `calc(${theme.heights.headerMobile} + ${theme.safeArea.top})`};
  z-index: ${({ theme }) => theme.zIndex.floating};
  width: 100vw;
  height: 4px;
  max-width: 100vw;
  margin-top: ${({ device }) => {
    if (device === 'pc') return `-${PC_HORIZONTAL_PADDING}px`;
    return device === 'mobile' ? '-32px' : '-48px';
  }};
  margin-bottom: ${({ device }) => (device === 'mobile' ? '28px' : '44px')};
  margin-left: calc(50% - 50vw);
`;

const ContentLayoutWrapper = styled.div<{ device: Device }>`
  width: 100%;
  max-width: ${({ device }) => (device === 'pc' ? '920px' : '100%')};
  margin: 0 auto;
  padding: ${({ device }) => (device === 'mobile' ? '0' : '0 24px')};

  display: flex;
  gap: ${({ device }) => (device === 'pc' ? '40px' : '0')};
  align-items: flex-start;
`;

const ActionRail = styled.div`
  width: 56px;
  flex-shrink: 0;
`;

const Article = styled.article<{ device: Device }>`
  width: 100%;
  margin-top: ${({ device }) => (device === 'mobile' ? '0' : '60px')};
`;

const GoToListButton = styled(Button)<{ device: Device }>`
  margin-bottom: ${({ device }) => (device === 'mobile' ? '20px' : '40px')};
  padding: 0;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t7Regular};

  transition: color 0.2s ease;

  &:hover {
    background-color: transparent;
    color: ${({ theme }) => theme.colors.primaryBomBom};
  }
`;

const ShareRow = styled.div`
  margin-top: 48px;

  display: flex;
  justify-content: flex-end;
`;
