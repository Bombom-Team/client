import { getPlainText } from './tiptap';
import type { PostDetail } from '@/pages/blog/types/post';

const SITE_URL = 'https://www.bombom.news';

// API가 한국 시각을 시간대 없이 내려주므로 검색엔진이 다른 시간대로 읽지 않게 붙입니다.
export const getPublishedTime = (publishedAt: string) => `${publishedAt}+09:00`;

export const createBlogPostingSchema = (post: PostDetail, url: string) => {
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: getPlainText(post.content).slice(0, 200),
    datePublished: getPublishedTime(post.publishedAt),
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
