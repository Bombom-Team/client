import HtmlWebpackPlugin from 'html-webpack-plugin';
import { renderToStaticMarkup } from 'react-dom/server';
import webpack from 'webpack';
import { fetchBlogPosts } from './blog';
import { fetchDetailPageNewsletters } from './newsletters';
import { warn } from './request';
import { STATIC_HEAD_ATTRIBUTE } from '../src/constants/seo';
import { createBlogPostHead } from '../src/pages/blog/utils/seo';
import { createNewsletterHead } from '../src/pages/newsletter-detail/utils/seo';
import { getPlainText } from '../src/utils/tiptap/getPlainText';
import { renderTiptapJson } from '../src/utils/tiptap/renderTiptapJson';
import { validateTiptapDoc } from '../src/utils/tiptap/validateTiptapDoc';
import {
  createSlug,
  getBlogPostPath,
  getBlogPostUrl,
  getNewsletterDetailPath,
  getNewsletterDetailUrl,
} from '../src/utils/url';
import type { BuildBlogPost } from './blog';
import type { BuildNewsletter } from './newsletters';
import type { PageHead, PageHeadMeta } from '../src/types/head';

const PLUGIN_NAME = 'PrerenderPlugin';
const WARNING_TITLE = 'prerender';

interface PrerenderedPage {
  fileName: string;
  html: string;
}

type MetaKey = ['name' | 'property', string];
type NamedMeta = Exclude<PageHeadMeta, { title: string }>;

const STATIC_HEAD_TAG_PATTERN = new RegExp(
  `<title\\b[^>]*\\b${STATIC_HEAD_ATTRIBUTE}\\b[^>]*>[\\s\\S]*?</title>|<meta\\b[^>]*\\b${STATIC_HEAD_ATTRIBUTE}\\b[^>]*>`,
  'g',
);

// 앱이 마운트되면 React가 #root 안을 다시 그리므로, 이 본문은 JS를 실행하지 않는 크롤러와 첫 로딩 직전에만 보입니다.
const ROOT_ELEMENT_PATTERN = /<div id="?root"?>\s*<\/div>/;
const PRERENDERED_BODY_ATTRIBUTE = 'data-prerendered';

// 앱 스타일이 적용되기 전에 잠깐 보이는 본문이 읽을 만하도록 최소한의 스타일만 둡니다.
// data-static-head를 붙여 앱이 시작할 때 다른 미리 넣은 태그와 함께 지워지게 합니다.
const PRERENDERED_BODY_STYLE = `<style ${STATIC_HEAD_ATTRIBUTE}>[${PRERENDERED_BODY_ATTRIBUTE}]{max-width:720px;margin:0 auto;padding:24px 16px;font-family:system-ui,sans-serif;line-height:1.7;color:#222;word-break:keep-all}[${PRERENDERED_BODY_ATTRIBUTE}] img{max-width:100%;height:auto}</style>`;

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const getMetaKey = (meta: NamedMeta): MetaKey =>
  'name' in meta ? ['name', meta.name] : ['property', meta.property];

const renderMeta = (meta: PageHeadMeta) => {
  if ('title' in meta) {
    return `<title ${STATIC_HEAD_ATTRIBUTE}>${escapeHtml(meta.title)}</title>`;
  }

  const [key, value] = getMetaKey(meta);
  return `<meta ${STATIC_HEAD_ATTRIBUTE} ${key}="${escapeHtml(value)}" content="${escapeHtml(meta.content)}">`;
};

const renderHead = ({ meta, links, scripts }: PageHead) =>
  [
    ...meta.map(renderMeta),
    ...links.map(
      ({ rel, href }) =>
        `<link ${STATIC_HEAD_ATTRIBUTE} rel="${escapeHtml(rel)}" href="${escapeHtml(href)}">`,
    ),
    // JSON 안의 `</script>`가 script 태그를 닫지 않도록 `<`를 escape합니다.
    ...scripts.map(
      ({ type, children }) =>
        `<script ${STATIC_HEAD_ATTRIBUTE} type="${escapeHtml(type)}">${children.replace(/</g, '\\u003c')}</script>`,
    ),
  ].join('');

const renderNewsletterBody = ({
  name,
  description,
  category,
  imageUrl,
}: BuildNewsletter) =>
  [
    `<main ${PRERENDERED_BODY_ATTRIBUTE}>`,
    '<article>',
    `<h1>${escapeHtml(name)}</h1>`,
    `<p>카테고리: ${escapeHtml(category)}</p>`,
    imageUrl
      ? `<img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(name)}" width="120" height="120">`
      : '',
    `<p>${escapeHtml(description)}</p>`,
    `<p>봄봄에서 ${escapeHtml(name)}을(를) 구독하고, 받은 글을 한곳에서 읽고 메모할 수 있습니다.</p>`,
    '</article>',
    '<nav><a href="/">봄봄 홈</a> · <a href="/blog">봄봄 블로그</a></nav>',
    '</main>',
  ].join('');

// React는 img마다 preload link를 앞에 붙입니다. 첫 로딩에 본문 이미지를 모두 받지 않도록 지웁니다.
const IMAGE_PRELOAD_LINK_PATTERN = /<link rel="preload" as="image"[^>]*>/g;

// 앱의 블로그 상세와 같은 렌더러로 본문을 그립니다. React가 텍스트와 속성을 escape합니다.
const renderBlogPostContent = (content: string) =>
  renderToStaticMarkup(renderTiptapJson(validateTiptapDoc(content))).replace(
    IMAGE_PRELOAD_LINK_PATTERN,
    '',
  );

const renderBlogPostBody = ({
  title,
  categoryName,
  publishedAt,
  thumbnailImageUrl,
  hashTags,
  content,
}: BuildBlogPost) =>
  [
    `<main ${PRERENDERED_BODY_ATTRIBUTE}>`,
    '<article>',
    `<h1>${escapeHtml(title)}</h1>`,
    `<p>${escapeHtml(categoryName)} · <time datetime="${escapeHtml(publishedAt)}">${escapeHtml(publishedAt.slice(0, 10))}</time></p>`,
    thumbnailImageUrl
      ? `<img src="${escapeHtml(thumbnailImageUrl)}" alt="${escapeHtml(title)}">`
      : '',
    renderBlogPostContent(content),
    hashTags.length > 0
      ? `<p>${hashTags.map((tag) => `#${escapeHtml(tag)}`).join(' ')}</p>`
      : '',
    '</article>',
    '<nav><a href="/blog">봄봄 블로그 목록</a> · <a href="/">봄봄 홈</a></nav>',
    '</main>',
  ].join('');

interface PageSource {
  path: string;
  head: PageHead;
  body: string;
}

const createPage = (
  template: string,
  { path, head, body }: PageSource,
): PrerenderedPage => ({
  fileName: `${path.slice(1)}/index.html`,
  // 문자열을 넘기면 설명이나 본문의 `$&`, `$'` 등이 치환 패턴으로 해석되므로 함수로 넘깁니다.
  html: template
    .replace(STATIC_HEAD_TAG_PATTERN, '')
    .replace(
      '</head>',
      () => `${renderHead(head)}${PRERENDERED_BODY_STYLE}</head>`,
    )
    .replace(ROOT_ELEMENT_PATTERN, () => `<div id="root">${body}</div>`),
});

const toNewsletterPageSource = (newsletter: BuildNewsletter): PageSource => {
  const { newsletterId, name } = newsletter;

  return {
    path: getNewsletterDetailPath(newsletterId, name),
    head: createNewsletterHead(
      newsletter,
      getNewsletterDetailUrl(newsletterId, name),
    ),
    body: renderNewsletterBody(newsletter),
  };
};

const toBlogPostPageSource = (post: BuildBlogPost): PageSource => ({
  path: getBlogPostPath(post.postId, post.title),
  head: createBlogPostHead(
    post,
    getBlogPostUrl(post.postId, post.title),
    getPlainText(post.content),
  ),
  body: renderBlogPostBody(post),
});

interface PageGroup<T> {
  label: string;
  fetchItems: (apiBaseUrl: string) => Promise<T[]>;
  toPageSource: (item: T) => PageSource;
}

const NEWSLETTER_PAGE_GROUP: PageGroup<BuildNewsletter> = {
  label: '뉴스레터 상세',
  fetchItems: fetchDetailPageNewsletters,
  toPageSource: toNewsletterPageSource,
};

const BLOG_POST_PAGE_GROUP: PageGroup<BuildBlogPost> = {
  label: '블로그 글',
  // 제목에서 slug를 만들 수 없는 글은 상세 주소가 비므로 HTML을 만들지 않습니다.
  fetchItems: async (apiBaseUrl) =>
    (await fetchBlogPosts(apiBaseUrl)).filter(({ title }) => createSlug(title)),
  toPageSource: toBlogPostPageSource,
};

/**
 * 한 종류의 상세 페이지마다 SPA index.html의 head에 메타 태그를, #root에 본문을 넣은 HTML을 만듭니다.
 * 조회에 실패해도 빌드를 막지 않고 그 종류의 HTML 없이 진행합니다. 이 경우 지금처럼 SPA index.html이 응답됩니다.
 */
const createPages = async <T>(
  template: string,
  apiBaseUrl: string,
  { label, fetchItems, toPageSource }: PageGroup<T>,
): Promise<PrerenderedPage[]> => {
  try {
    const items = await fetchItems(apiBaseUrl);

    if (items.length === 0) {
      warn(WARNING_TITLE, `조회된 ${label}이 없어 HTML을 생성하지 않습니다.`);
    }

    return items.map((item) => createPage(template, toPageSource(item)));
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    warn(
      WARNING_TITLE,
      `${label} 조회나 HTML 생성에 실패해 ${label} HTML을 생성하지 않습니다: ${reason}`,
    );
    return [];
  }
};

const createPrerenderedPages = async (
  template: string,
  apiBaseUrl: string | undefined,
): Promise<PrerenderedPage[]> => {
  if (!apiBaseUrl) {
    warn(WARNING_TITLE, 'API_BASE_URL이 없어 상세 HTML을 생성하지 않습니다.');
    return [];
  }

  if (!template.includes('</head>')) {
    warn(
      WARNING_TITLE,
      'index.html에 </head>가 없어 상세 HTML을 생성하지 않습니다.',
    );
    return [];
  }

  if (!ROOT_ELEMENT_PATTERN.test(template)) {
    warn(
      WARNING_TITLE,
      'index.html에서 빈 #root를 찾지 못해 상세 HTML에 본문 없이 head만 넣습니다.',
    );
  }

  const pageGroups = await Promise.all([
    createPages(template, apiBaseUrl, NEWSLETTER_PAGE_GROUP),
    createPages(template, apiBaseUrl, BLOG_POST_PAGE_GROUP),
  ]);
  return pageGroups.flat();
};

/**
 * HtmlWebpackPlugin이 만든 최종 index.html을 템플릿으로 상세 HTML을 추가로 출력합니다.
 * 출력 경로: newsletters/{id}/{slug}/index.html, blog/post/{id}/{slug}/index.html
 */
export const createPrerenderPlugin = (
  apiBaseUrl: string | undefined,
): webpack.WebpackPluginInstance => ({
  apply: (compiler) => {
    compiler.hooks.compilation.tap(PLUGIN_NAME, (compilation) => {
      HtmlWebpackPlugin.getCompilationHooks(compilation).beforeEmit.tapPromise(
        PLUGIN_NAME,
        async (data) => {
          if (data.outputName !== 'index.html') return data;

          const pages = await createPrerenderedPages(data.html, apiBaseUrl);
          pages.forEach(({ fileName, html }) => {
            compilation.emitAsset(
              fileName,
              new webpack.sources.RawSource(html),
            );
          });

          return data;
        },
      );
    });
  },
});
