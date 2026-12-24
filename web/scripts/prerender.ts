import HtmlWebpackPlugin from 'html-webpack-plugin';
import webpack from 'webpack';
import { fetchDetailPageNewsletters, warn } from './newsletters';
import { STATIC_HEAD_ATTRIBUTE } from '../src/constants/seo';
import { createNewsletterHead } from '../src/pages/newsletter-detail/utils/seo';
import {
  getNewsletterDetailPath,
  getNewsletterDetailUrl,
} from '../src/utils/url';
import type { BuildNewsletter } from './newsletters';
import type {
  NewsletterHead,
  NewsletterHeadMeta,
} from '../src/pages/newsletter-detail/utils/seo';

const PLUGIN_NAME = 'NewsletterPrerenderPlugin';
const WARNING_TITLE = 'prerender';

interface PrerenderedPage {
  fileName: string;
  html: string;
}

type MetaKey = ['name' | 'property', string];
type NamedMeta = Exclude<NewsletterHeadMeta, { title: string }>;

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

const renderMeta = (meta: NewsletterHeadMeta) => {
  if ('title' in meta) {
    return `<title ${STATIC_HEAD_ATTRIBUTE}>${escapeHtml(meta.title)}</title>`;
  }

  const [key, value] = getMetaKey(meta);
  return `<meta ${STATIC_HEAD_ATTRIBUTE} ${key}="${escapeHtml(value)}" content="${escapeHtml(meta.content)}">`;
};

const renderHead = ({ meta, links, scripts }: NewsletterHead) =>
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

const createNewsletterPage = (
  template: string,
  newsletter: BuildNewsletter,
): PrerenderedPage => {
  const { newsletterId, name } = newsletter;
  const url = getNewsletterDetailUrl(newsletterId, name);
  const head = renderHead(createNewsletterHead(newsletter, url));
  const body = renderNewsletterBody(newsletter);

  return {
    fileName: `${getNewsletterDetailPath(newsletterId, name).slice(1)}/index.html`,
    // 문자열을 넘기면 뉴스레터 설명의 `$&`, `$'` 등이 치환 패턴으로 해석되므로 함수로 넘깁니다.
    html: template
      .replace(STATIC_HEAD_TAG_PATTERN, '')
      .replace('</head>', () => `${head}${PRERENDERED_BODY_STYLE}</head>`)
      .replace(ROOT_ELEMENT_PATTERN, () => `<div id="root">${body}</div>`),
  };
};

/**
 * 뉴스레터마다 SPA index.html의 head에 상세 메타 태그를, #root에 상세 본문을 넣은 HTML을 만듭니다.
 * 조회에 실패해도 빌드를 막지 않고 HTML 없이 진행합니다. 이 경우 지금처럼 SPA index.html이 응답됩니다.
 */
const createNewsletterPages = async (
  template: string,
  apiBaseUrl: string | undefined,
): Promise<PrerenderedPage[]> => {
  if (!apiBaseUrl) {
    warn(
      WARNING_TITLE,
      'API_BASE_URL이 없어 뉴스레터 상세 HTML을 생성하지 않습니다.',
    );
    return [];
  }

  if (!template.includes('</head>')) {
    warn(
      WARNING_TITLE,
      'index.html에 </head>가 없어 뉴스레터 상세 HTML을 생성하지 않습니다.',
    );
    return [];
  }

  if (!ROOT_ELEMENT_PATTERN.test(template)) {
    warn(
      WARNING_TITLE,
      'index.html에서 빈 #root를 찾지 못해 뉴스레터 상세 HTML에 본문 없이 head만 넣습니다.',
    );
  }

  try {
    const newsletters = await fetchDetailPageNewsletters(apiBaseUrl);

    if (newsletters.length === 0) {
      warn(
        WARNING_TITLE,
        '조회된 뉴스레터가 없어 뉴스레터 상세 HTML을 생성하지 않습니다.',
      );
    }

    return newsletters.map((newsletter) =>
      createNewsletterPage(template, newsletter),
    );
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    warn(
      WARNING_TITLE,
      `뉴스레터 목록 조회에 실패해 뉴스레터 상세 HTML을 생성하지 않습니다: ${reason}`,
    );
    return [];
  }
};

/**
 * HtmlWebpackPlugin이 만든 최종 index.html을 템플릿으로 뉴스레터 상세 HTML을 추가로 출력합니다.
 * 출력 경로: newsletters/{id}/{slug}/index.html
 */
export const createNewsletterPrerenderPlugin = (
  apiBaseUrl: string | undefined,
): webpack.WebpackPluginInstance => ({
  apply: (compiler) => {
    compiler.hooks.compilation.tap(PLUGIN_NAME, (compilation) => {
      HtmlWebpackPlugin.getCompilationHooks(compilation).beforeEmit.tapPromise(
        PLUGIN_NAME,
        async (data) => {
          if (data.outputName !== 'index.html') return data;

          const pages = await createNewsletterPages(data.html, apiBaseUrl);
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
