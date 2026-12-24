import { fetchBlogPosts } from './blog';
import { fetchDetailPageNewsletters } from './newsletters';
import { warn } from './request';
import { getBlogPostUrl, getNewsletterDetailUrl } from '../src/utils/url';
import type { BuildBlogPost } from './blog';
import type { BuildNewsletter } from './newsletters';

const WARNING_TITLE = 'sitemap';

interface UrlEntry {
  loc: string;
  lastmod?: string;
}

const renderUrlEntry = ({ loc, lastmod }: UrlEntry) =>
  [
    '  <url>',
    `    <loc>${encodeURI(loc)}</loc>`,
    ...(lastmod ? [`    <lastmod>${lastmod}</lastmod>`] : []),
    '  </url>',
  ].join('\n');

const toNewsletterUrlEntry = ({
  newsletterId,
  name,
}: BuildNewsletter): UrlEntry => ({
  loc: getNewsletterDetailUrl(newsletterId, name),
});

// publishedAt에는 시간대가 없어 sitemap 형식(W3C Datetime)에 맞게 날짜만 씁니다.
const toBlogPostUrlEntry = ({
  postId,
  title,
  publishedAt,
}: BuildBlogPost): UrlEntry => ({
  loc: getBlogPostUrl(postId, title),
  lastmod: publishedAt.slice(0, 10),
});

interface UrlGroup<T> {
  label: string;
  fetchItems: (apiBaseUrl: string) => Promise<T[]>;
  toUrlEntry: (item: T) => UrlEntry;
}

const NEWSLETTER_URL_GROUP: UrlGroup<BuildNewsletter> = {
  label: '뉴스레터 상세',
  fetchItems: fetchDetailPageNewsletters,
  toUrlEntry: toNewsletterUrlEntry,
};

const BLOG_POST_URL_GROUP: UrlGroup<BuildBlogPost> = {
  label: '블로그 글',
  fetchItems: fetchBlogPosts,
  toUrlEntry: toBlogPostUrlEntry,
};

const renderUrlGroup = async <T>(
  apiBaseUrl: string,
  { label, fetchItems, toUrlEntry }: UrlGroup<T>,
) => {
  try {
    const items = await fetchItems(apiBaseUrl);

    if (items.length === 0) {
      warn(
        WARNING_TITLE,
        `조회된 ${label}이 없어 ${label} URL 없이 sitemap을 생성합니다.`,
      );
      return '';
    }

    return `  <!-- ${label} (빌드 시 생성) -->\n${items.map((item) => renderUrlEntry(toUrlEntry(item))).join('\n')}\n\n`;
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    warn(
      WARNING_TITLE,
      `${label} 목록 조회에 실패해 ${label} URL 없이 sitemap을 생성합니다: ${reason}`,
    );
    return '';
  }
};

/**
 * 정적 sitemap에 뉴스레터 상세와 블로그 글 URL을 추가합니다.
 * 조회에 실패해도 빌드를 막지 않고 실패한 종류의 URL만 빼고 반환합니다.
 */
export const appendDynamicUrls = async (
  sitemap: string,
  apiBaseUrl: string | undefined,
) => {
  if (!apiBaseUrl) {
    warn(
      WARNING_TITLE,
      'API_BASE_URL이 없어 뉴스레터 상세와 블로그 글 URL 없이 sitemap을 생성합니다.',
    );
    return sitemap;
  }

  const groups = await Promise.all([
    renderUrlGroup(apiBaseUrl, NEWSLETTER_URL_GROUP),
    renderUrlGroup(apiBaseUrl, BLOG_POST_URL_GROUP),
  ]);

  return sitemap.replace('</urlset>', () => `${groups.join('')}</urlset>`);
};
