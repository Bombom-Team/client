import {
  LITERACY_VISITOR_ID_PARAM,
  visitorIdStorage,
} from '@/constants/literacyQuiz';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isVisitorId = (value: unknown): value is string =>
  typeof value === 'string' && UUID_PATTERN.test(value);

/**
 * 인앱브라우저에서 '외부 브라우저로 열기'를 하면 지금 주소만 넘어가고 localStorage는 따라가지 않는다.
 * 저장된 문해력 평가 visitorId가 있으면 주소의 search에 실어, 외부 브라우저에서도 같은 방문자로 이어지게 한다.
 */
export const withLiteracyVisitorId = <T extends object>(
  search: T,
): T & { [LITERACY_VISITOR_ID_PARAM]?: string } => {
  const visitorId = visitorIdStorage.get();
  if (!isVisitorId(visitorId)) return search;

  return { ...search, [LITERACY_VISITOR_ID_PARAM]: visitorId };
};
