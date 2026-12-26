import { getAppliedArticlesQuery } from './getAppliedArticlesQuery';

const COMMON_PARAMS = { newsletterId: 3, page: 0, size: 6 };

describe('getAppliedArticlesQuery', () => {
  it('유효한 검색어가 있으면 검색어를 적용하고 읽음 제외와 날짜는 뺀다', () => {
    expect(
      getAppliedArticlesQuery({
        ...COMMON_PARAMS,
        keyword: '봄봄',
        unreadOnly: true,
        date: '2026-12-27',
      }),
    ).toEqual({
      type: 'search',
      params: { ...COMMON_PARAMS, keyword: '봄봄' },
    });
  });

  it('검색어가 없으면 읽음 제외와 날짜를 적용한다', () => {
    expect(
      getAppliedArticlesQuery({
        ...COMMON_PARAMS,
        keyword: '',
        unreadOnly: true,
        date: '2026-12-27',
      }),
    ).toEqual({
      type: 'list',
      params: { ...COMMON_PARAMS, unreadOnly: true, date: '2026-12-27' },
    });
  });
});
