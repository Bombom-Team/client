import { http, HttpResponse } from 'msw';
import {
  ARTICLE_DETAIL,
  LONG_URL_ARTICLE_DETAIL,
  LONG_URL_ARTICLE_ID,
  MAEIL_MAIL_ARTICLE_DETAIL,
  MAEIL_MAIL_ARTICLE_ID,
} from '../datas/articleDetail';
import {
  ARTICLE_FONT_SIZE_ARTICLES,
  ARTICLE_FONT_SIZE_MOCKS,
} from '../datas/articleFontSizeMocks';
import { ARTICLES as ORIGINAL_ARTICLES } from '../datas/articles';
import {
  PREVIOUS_ARTICLE_DETAILS,
  PREVIOUS_ARTICLES,
} from '../datas/previousArticles';
import { TRENDY_NEWSLETTERS } from '../datas/trendyNewsLetter';
import { ENV } from '@/apis/env';

const baseURL = ENV.baseUrl;
let ARTICLES = [...ARTICLE_FONT_SIZE_ARTICLES, ...ORIGINAL_ARTICLES];
// 읽음 처리한 글은 새로고침 전까지 상세 조회에서도 읽음으로 내려준다
const readArticleIds = new Set<number>();

const sortArticlesByArrivedDateTime = (
  articles: typeof ARTICLES,
  direction: 'ASC' | 'DESC',
) => {
  const sign = direction === 'ASC' ? 1 : -1;
  return [...articles].sort(
    (a, b) =>
      sign *
      (new Date(a.arrivedDateTime ?? 0).getTime() -
        new Date(b.arrivedDateTime ?? 0).getTime()),
  );
};

export const articleHandlers = [
  // 뉴스레터 통계
  http.get(`${baseURL}/articles/statistics/newsletters`, () => {
    // 구독 목록 mock(TRENDY_NEWSLETTERS 앞 5개)과 같은 뉴스레터 id로 개수를 돌려준다
    const newsletters = TRENDY_NEWSLETTERS.slice(0, 5)
      .map(({ newsletterId, name, imageUrl }, index) => ({
        id: newsletterId,
        name,
        imageUrl,
        articleCount: [12, 3, 7, 24, 0][index] ?? 0,
      }))
      .filter(({ articleCount }) => articleCount > 0);

    return HttpResponse.json({
      totalCount: newsletters.reduce(
        (sum, { articleCount }) => sum + articleCount,
        0,
      ),
      newsletters,
    });
  }),

  // 지난 뉴스레터 목록
  http.get(`${baseURL}/articles/previous`, ({ request }) => {
    const url = new URL(request.url);
    const newsletterId = url.searchParams.get('newsletterId');
    const limit = url.searchParams.get('limit');

    if (!newsletterId || Number(newsletterId) <= 0) {
      return HttpResponse.json(
        { message: 'newsletterId는 1 이상의 값이어야 합니다.' },
        { status: 400 },
      );
    }

    if (!limit || Number(limit) <= 0 || Number(limit) > 10) {
      return HttpResponse.json(
        { message: 'limit은 1 이상 10 이하의 값이어야 합니다.' },
        { status: 400 },
      );
    }

    return HttpResponse.json(PREVIOUS_ARTICLES.slice(0, Number(limit)), {
      status: 200,
    });
  }),

  // 지난 뉴스레터 상세
  http.get(`${baseURL}/articles/previous/:id`, ({ params }) => {
    const { id } = params;
    const article = PREVIOUS_ARTICLE_DETAILS[Number(id)];

    if (!article) {
      return HttpResponse.json(
        { message: '해당 아티클을 찾을 수 없습니다.' },
        { status: 404 },
      );
    }

    return HttpResponse.json(article, { status: 200 });
  }),

  // 아티클 상세
  http.get(`${baseURL}/articles/:id`, ({ params }) => {
    const articleId = Number(params.id);
    const articleFontSizeMock = ARTICLE_FONT_SIZE_MOCKS.find(
      (mock) => mock.articleId === articleId,
    );

    const getDetail = () => {
      if (articleFontSizeMock) return articleFontSizeMock.detail;
      if (articleId === MAEIL_MAIL_ARTICLE_ID) return MAEIL_MAIL_ARTICLE_DETAIL;
      if (articleId === LONG_URL_ARTICLE_ID) return LONG_URL_ARTICLE_DETAIL;
      return ARTICLE_DETAIL;
    };
    const detail = getDetail();

    return HttpResponse.json(
      readArticleIds.has(articleId) ? { ...detail, isRead: true } : detail,
    );
  }),

  // 아티클 읽음 처리
  http.patch(`${baseURL}/articles/:id/read`, ({ params }) => {
    const articleId = Number(params.id);
    readArticleIds.add(articleId);
    ARTICLES = ARTICLES.map((article) =>
      article.articleId === articleId ? { ...article, isRead: true } : article,
    );

    return new HttpResponse(null, { status: 204 });
  }),

  // 아티클 목록
  http.get(`${baseURL}/articles`, ({ request }) => {
    const url = new URL(request.url);
    const [, direction] = (url.searchParams.get('sort') ?? '').split(',');
    const sortedArticles = sortArticlesByArrivedDateTime(
      ARTICLES,
      direction === 'ASC' ? 'ASC' : 'DESC',
    );

    return HttpResponse.json({
      totalPages: 1,
      totalElements: sortedArticles.length,
      first: true,
      last: true,
      size: sortedArticles.length,
      content: sortedArticles,
      number: 0,
      sort: {
        empty: true,
        unsorted: true,
        sorted: true,
      },
      pageable: {
        offset: 0,
        sort: {
          empty: true,
          unsorted: true,
          sorted: true,
        },
        unpaged: true,
        paged: true,
        pageNumber: 0,
        pageSize: ARTICLES.length,
      },
      numberOfElements: ARTICLES.length,
      empty: ARTICLES.length === 0,
    });
  }),

  http.delete(`${baseURL}/articles`, async ({ request }) => {
    const body = (await request.json()) as { articleIds?: number[] };
    const { articleIds } = body;

    if (!Array.isArray(articleIds) || articleIds.length === 0) {
      return HttpResponse.json(
        { message: 'ids는 1개 이상의 숫자 배열이어야 합니다.' },
        { status: 400 },
      );
    }

    ARTICLES = ARTICLES.filter(
      (article) => !articleIds.includes(article.articleId),
    );

    return new HttpResponse(null, { status: 204 });
  }),
];
