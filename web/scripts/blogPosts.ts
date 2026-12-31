import { REQUEST_TIMEOUT_MS, withRetry } from './newsletters';
import type { PostListItem } from '../src/pages/blog/types/post';

// 발행된 글을 한 번에 조회하기 위한 크기입니다.
const PAGE_SIZE = 1000;

type BuildBlogPost = Pick<PostListItem, 'postId' | 'title'>;

const isBuildBlogPost = (value: unknown): value is BuildBlogPost => {
  if (typeof value !== 'object' || value === null) return false;

  const { postId, title } = value as Record<string, unknown>;
  return typeof postId === 'number' && typeof title === 'string';
};

const requestBlogPosts = async (apiBaseUrl: string) => {
  const response = await fetch(
    `${apiBaseUrl}/blog/posts?page=0&size=${PAGE_SIZE}`,
    { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) },
  );
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const body: unknown = await response.json();
  const posts =
    typeof body === 'object' && body !== null
      ? (body as Record<string, unknown>).content
      : undefined;
  if (!Array.isArray(posts)) {
    throw new Error('응답에 content 배열이 없습니다');
  }

  return posts.filter(isBuildBlogPost);
};

/** 발행된 블로그 글 목록을 조회합니다. */
export const fetchBlogPosts = (apiBaseUrl: string) =>
  withRetry(() => requestBlogPosts(apiBaseUrl));
