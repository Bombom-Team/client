import { fetchBlogPosts } from './blog';
import { fetchDetailPageNewsletters } from './newsletters';
import { warn } from './request';
import { getBlogPostUrl, getNewsletterDetailUrl } from '../src/utils/url';
import type { BuildBlogPost } from './blog';
import type { BuildNewsletter } from './newsletters';

const WARNING_TITLE = 'llms.txt';
const DESCRIPTION_MAX_LENGTH = 120;

// 마크다운 링크 문법이 깨지지 않도록 대괄호와 줄바꿈을 정리합니다.
const toLinkText = (value: string) =>
  value.replace(/[[\]]/g, '').replace(/\s+/g, ' ').trim();

const toLinkLine = (text: string, url: string, description: string) => {
  const summary = description
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, DESCRIPTION_MAX_LENGTH);
  const link = `- [${toLinkText(text)}](${encodeURI(url)})`;

  return summary ? `${link}: ${summary}` : link;
};

const toBlogPostLine = ({ postId, title, description }: BuildBlogPost) =>
  toLinkLine(title, getBlogPostUrl(postId, title), description);

const toNewsletterLine = ({
  newsletterId,
  name,
  category,
  description,
}: BuildNewsletter) =>
  toLinkLine(
    name,
    getNewsletterDetailUrl(newsletterId, name),
    `${category} · ${description}`,
  );

interface LinkSection<T> {
  heading: string;
  label: string;
  fetchItems: (apiBaseUrl: string) => Promise<T[]>;
  toLine: (item: T) => string;
}

const BLOG_POST_SECTION: LinkSection<BuildBlogPost> = {
  heading: '블로그 글',
  label: '블로그 글',
  fetchItems: fetchBlogPosts,
  toLine: toBlogPostLine,
};

const NEWSLETTER_SECTION: LinkSection<BuildNewsletter> = {
  heading: '봄봄의 뉴스레터',
  label: '뉴스레터',
  fetchItems: fetchDetailPageNewsletters,
  toLine: toNewsletterLine,
};

const renderSection = async <T>(
  apiBaseUrl: string,
  { heading, label, fetchItems, toLine }: LinkSection<T>,
) => {
  try {
    const items = await fetchItems(apiBaseUrl);
    if (items.length === 0) return '';

    return `\n## ${heading}\n\n${items.map(toLine).join('\n')}\n`;
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    warn(
      WARNING_TITLE,
      `${label} 목록 조회에 실패해 ${label} 링크 없이 llms.txt를 생성합니다: ${reason}`,
    );
    return '';
  }
};

/**
 * 정적 llms.txt 뒤에 블로그 글과 뉴스레터 상세 링크를 추가합니다.
 * 조회에 실패해도 빌드를 막지 않고 실패한 종류의 링크만 빼고 반환합니다.
 */
export const appendLlmsLinks = async (
  llms: string,
  apiBaseUrl: string | undefined,
) => {
  if (!apiBaseUrl) {
    warn(
      WARNING_TITLE,
      'API_BASE_URL이 없어 블로그 글과 뉴스레터 링크 없이 llms.txt를 생성합니다.',
    );
    return llms;
  }

  const sections = await Promise.all([
    renderSection(apiBaseUrl, BLOG_POST_SECTION),
    renderSection(apiBaseUrl, NEWSLETTER_SECTION),
  ]);

  return `${llms.trimEnd()}\n${sections.join('')}`;
};
