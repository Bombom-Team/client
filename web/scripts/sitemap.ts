import { fetchBlogPosts } from './blogPosts';
import { fetchDetailPageNewsletters, warn } from './newsletters';
import { getBlogPostUrl, getNewsletterDetailUrl } from '../src/utils/url';

interface UrlSource {
  label: string;
  fetchUrls: (apiBaseUrl: string) => Promise<string[]>;
}

const URL_SOURCES: UrlSource[] = [
  {
    label: '뉴스레터 상세',
    fetchUrls: async (apiBaseUrl) => {
      const newsletters = await fetchDetailPageNewsletters(apiBaseUrl);
      return newsletters.map(({ newsletterId, name }) =>
        getNewsletterDetailUrl(newsletterId, name),
      );
    },
  },
  {
    label: '블로그 글',
    fetchUrls: async (apiBaseUrl) => {
      const posts = await fetchBlogPosts(apiBaseUrl);
      return posts.map(({ postId, title }) => getBlogPostUrl(postId, title));
    },
  },
];

const createUrlEntry = (url: string) =>
  `  <url>\n    <loc>${encodeURI(url)}</loc>\n  </url>`;

// 한 종류의 조회가 실패해도 나머지 URL은 sitemap에 들어가도록 종류별로 오류를 처리합니다.
const createUrlSection = async (
  { label, fetchUrls }: UrlSource,
  apiBaseUrl: string,
) => {
  try {
    const urls = await fetchUrls(apiBaseUrl);

    if (urls.length === 0) {
      warn(
        'sitemap',
        `조회 결과가 없어 ${label} URL 없이 sitemap을 생성합니다.`,
      );
      return '';
    }

    return `  <!-- ${label} (빌드 시 생성) -->\n${urls.map(createUrlEntry).join('\n')}\n\n`;
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    warn(
      'sitemap',
      `조회에 실패해 ${label} URL 없이 sitemap을 생성합니다: ${reason}`,
    );
    return '';
  }
};

/**
 * 정적 sitemap에 뉴스레터 상세와 블로그 글 URL을 추가합니다.
 * 조회에 실패해도 빌드를 막지 않고 해당 URL만 제외합니다.
 */
export const appendDynamicUrls = async (
  sitemap: string,
  apiBaseUrl: string | undefined,
) => {
  if (!apiBaseUrl) {
    warn(
      'sitemap',
      'API_BASE_URL이 없어 뉴스레터 상세·블로그 글 URL 없이 sitemap을 생성합니다.',
    );
    return sitemap;
  }

  const sections = await Promise.all(
    URL_SOURCES.map((source) => createUrlSection(source, apiBaseUrl)),
  );

  return sitemap.replace('</urlset>', `${sections.join('')}</urlset>`);
};
