// web/scripts/prerender.ts(webpack 빌드)에서도 import합니다. 빌드 때 지워지는 type import만 사용합니다.
import type { PostDetail } from '@/pages/blog/types/post';
import type { PageHead } from '@/types/head';

const SITE_URL = 'https://www.bombom.news';
const DESCRIPTION_MAX_LENGTH = 160;
const SCHEMA_DESCRIPTION_MAX_LENGTH = 200;

type BlogPostSeoSource = Pick<
  PostDetail,
  'title' | 'thumbnailImageUrl' | 'publishedAt' | 'hashTags'
>;

const createBlogPostingSchema = (
  post: BlogPostSeoSource,
  url: string,
  plainText: string,
) => {
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: plainText.slice(0, SCHEMA_DESCRIPTION_MAX_LENGTH),
    datePublished: post.publishedAt,
    url,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    author: {
      '@type': 'Organization',
      name: '봄봄',
      url: SITE_URL,
    },
    publisher: {
      '@type': 'Organization',
      name: '봄봄',
      url: SITE_URL,
    },
    keywords: post.hashTags.join(', '),
  };

  if (post.thumbnailImageUrl) {
    schema.image = post.thumbnailImageUrl;
  }

  return JSON.stringify(schema);
};

/**
 * 블로그 글 상세 페이지의 head 태그를 만듭니다.
 * 상세 route의 head와 빌드 때 생성하는 상세 HTML이 같은 값을 쓰도록 이 함수 하나로 만듭니다.
 * 본문 텍스트(`plainText`)는 호출하는 쪽에서 `getPlainText`로 만들어 넘깁니다.
 */
export const createBlogPostHead = (
  post: BlogPostSeoSource,
  url: string,
  plainText: string,
): PageHead => {
  const description = plainText.slice(0, DESCRIPTION_MAX_LENGTH);
  const image = post.thumbnailImageUrl;

  return {
    meta: [
      { title: post.title },
      { name: 'description', content: description },
      { name: 'robots', content: 'index, follow' },
      { property: 'og:title', content: post.title },
      { property: 'og:description', content: description },
      { property: 'og:image', content: image ?? '' },
      { property: 'og:type', content: 'article' },
      { property: 'og:url', content: url },
      { property: 'article:published_time', content: post.publishedAt },
      ...post.hashTags.map((tag) => ({
        property: 'article:tag',
        content: tag,
      })),
      {
        name: 'twitter:card',
        content: image ? 'summary_large_image' : 'summary',
      },
      { name: 'twitter:title', content: post.title },
      { name: 'twitter:description', content: description },
      ...(image
        ? [
            { name: 'twitter:image', content: image },
            { name: 'twitter:image:alt', content: post.title },
          ]
        : []),
    ],
    links: [{ rel: 'canonical', href: url }],
    scripts: [
      {
        type: 'application/ld+json',
        children: createBlogPostingSchema(post, url, plainText),
      },
    ],
  };
};
