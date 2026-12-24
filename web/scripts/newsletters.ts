import { fetchJsonWithRetry } from './request';
import type { Newsletter } from '../src/types/newsletter';

export type BuildNewsletter = Pick<
  Newsletter,
  'newsletterId' | 'name' | 'description' | 'category' | 'imageUrl' | 'source'
>;

const isBuildNewsletter = (value: unknown): value is BuildNewsletter => {
  if (typeof value !== 'object' || value === null) return false;

  const { newsletterId, name, description, category, imageUrl, source } =
    value as Record<string, unknown>;
  return (
    typeof newsletterId === 'number' &&
    typeof name === 'string' &&
    typeof description === 'string' &&
    typeof category === 'string' &&
    (imageUrl === undefined || typeof imageUrl === 'string') &&
    typeof source === 'string'
  );
};

const fetchNewsletters = async (apiBaseUrl: string) => {
  const body = await fetchJsonWithRetry(
    `${apiBaseUrl}/newsletters?includeSuspended=true`,
  );
  const newsletters =
    typeof body === 'object' && body !== null
      ? (body as Record<string, unknown>).newsletters
      : undefined;
  if (!Array.isArray(newsletters)) {
    throw new Error('응답에 newsletters 배열이 없습니다');
  }

  return newsletters.filter(isBuildNewsletter);
};

// 매일메일은 상세 페이지 대신 외부 사이트로 이동하므로 제외합니다.
const fetchDetailPageNewslettersWithRetry = async (apiBaseUrl: string) => {
  const newsletters = await fetchNewsletters(apiBaseUrl);
  return newsletters.filter(({ source }) => source !== 'MAEIL_MAIL');
};

// sitemap과 상세 HTML 생성이 같은 빌드에서 API를 한 번만 호출하도록 결과를 재사용합니다.
const detailPageNewslettersCache = new Map<
  string,
  Promise<BuildNewsletter[]>
>();

/** 상세 페이지가 있는 뉴스레터 목록을 조회합니다. */
export const fetchDetailPageNewsletters = (apiBaseUrl: string) => {
  const cached = detailPageNewslettersCache.get(apiBaseUrl);
  if (cached) return cached;

  const request = fetchDetailPageNewslettersWithRetry(apiBaseUrl);
  detailPageNewslettersCache.set(apiBaseUrl, request);
  return request;
};
