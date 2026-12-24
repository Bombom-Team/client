import { fetchJsonWithRetry } from './request';
import type { PostDetail, PostListItem } from '../src/pages/blog/types/post';

// 목록은 한 번에 받을 만큼 크게 요청하고, 남은 페이지가 있으면 이어서 받습니다.
const PAGE_SIZE = 100;
// 상세 조회를 한꺼번에 보내지 않도록 동시에 보내는 요청 수를 제한합니다.
const DETAIL_CONCURRENCY = 4;

export type BuildBlogPost = Pick<
  PostListItem,
  'postId' | 'title' | 'description' | 'publishedAt'
> &
  Pick<
    PostDetail,
    'content' | 'thumbnailImageUrl' | 'categoryName' | 'hashTags'
  >;

type BuildBlogPostSummary = Pick<
  PostListItem,
  'postId' | 'title' | 'description' | 'publishedAt'
>;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isBlogPostSummary = (value: unknown): value is BuildBlogPostSummary =>
  isRecord(value) &&
  typeof value.postId === 'number' &&
  typeof value.title === 'string' &&
  typeof value.description === 'string' &&
  typeof value.publishedAt === 'string';

const isBlogPostDetail = (
  value: unknown,
): value is Omit<BuildBlogPost, keyof BuildBlogPostSummary> =>
  isRecord(value) &&
  typeof value.content === 'string' &&
  typeof value.categoryName === 'string' &&
  Array.isArray(value.hashTags) &&
  (value.thumbnailImageUrl === undefined ||
    typeof value.thumbnailImageUrl === 'string');

const fetchBlogPostSummaries = async (apiBaseUrl: string) => {
  const summaries: BuildBlogPostSummary[] = [];

  for (let page = 0; ; page += 1) {
    const body = await fetchJsonWithRetry(
      `${apiBaseUrl}/blog/posts?page=${page}&size=${PAGE_SIZE}&sort=publishedAt,desc`,
    );
    if (!isRecord(body) || !Array.isArray(body.content)) {
      throw new Error('응답에 content 배열이 없습니다');
    }

    summaries.push(...body.content.filter(isBlogPostSummary));
    if (body.last !== false || body.content.length === 0) return summaries;
  }
};

const fetchBlogPost = async (
  apiBaseUrl: string,
  summary: BuildBlogPostSummary,
): Promise<BuildBlogPost> => {
  const body = await fetchJsonWithRetry(
    `${apiBaseUrl}/blog/posts/${summary.postId}`,
  );
  if (!isBlogPostDetail(body)) {
    throw new Error(`블로그 글 ${summary.postId}의 응답 형식이 다릅니다`);
  }

  return {
    ...summary,
    content: body.content,
    thumbnailImageUrl: body.thumbnailImageUrl,
    categoryName: body.categoryName,
    hashTags: body.hashTags,
  };
};

const fetchBlogPostsFromApi = async (apiBaseUrl: string) => {
  const summaries = await fetchBlogPostSummaries(apiBaseUrl);
  const posts: BuildBlogPost[] = [];

  for (let index = 0; index < summaries.length; index += DETAIL_CONCURRENCY) {
    const chunk = summaries.slice(index, index + DETAIL_CONCURRENCY);
    posts.push(
      ...(await Promise.all(
        chunk.map((summary) => fetchBlogPost(apiBaseUrl, summary)),
      )),
    );
  }

  return posts;
};

// 같은 빌드의 여러 단계가 API를 한 번만 호출하도록 결과를 재사용합니다.
const blogPostsCache = new Map<string, Promise<BuildBlogPost[]>>();

/** 공개된 블로그 글을 본문까지 조회합니다. */
export const fetchBlogPosts = (apiBaseUrl: string) => {
  const cached = blogPostsCache.get(apiBaseUrl);
  if (cached) return cached;

  const request = fetchBlogPostsFromApi(apiBaseUrl);
  blogPostsCache.set(apiBaseUrl, request);
  return request;
};
