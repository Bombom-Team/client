import { isVisitorId, withLiteracyVisitorId } from './literacyVisitorId';

const VISITOR_KEY = 'bombom-literacy-visitor-id';
const VISITOR_ID = '3f2b8c1e-9a4d-4e6f-8b2a-1c3d5e7f9a0b';

describe('isVisitorId', () => {
  it('UUID 형식만 visitorId로 본다', () => {
    expect(isVisitorId(VISITOR_ID)).toBe(true);
    expect(isVisitorId(VISITOR_ID.toUpperCase())).toBe(true);
    expect(isVisitorId('visitor-1')).toBe(false);
    expect(isVisitorId(`${VISITOR_ID}x`)).toBe(false);
    expect(isVisitorId(undefined)).toBe(false);
    expect(isVisitorId(123)).toBe(false);
  });
});

describe('withLiteracyVisitorId', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('저장된 visitorId가 있으면 lqv로 붙이고 기존 값은 그대로 둔다', () => {
    window.localStorage.setItem(VISITOR_KEY, JSON.stringify(VISITOR_ID));

    expect(
      withLiteracyVisitorId({ redirect: '/newsletters/1/a', tab: 'all' }),
    ).toEqual({ redirect: '/newsletters/1/a', tab: 'all', lqv: VISITOR_ID });
  });

  it('저장된 visitorId가 없으면 받은 값을 그대로 돌려준다', () => {
    const search = { redirect: '/today' };

    expect(withLiteracyVisitorId(search)).toEqual({ redirect: '/today' });
  });

  it('저장된 값이 UUID 형식이 아니면 붙이지 않는다', () => {
    window.localStorage.setItem(VISITOR_KEY, JSON.stringify('visitor-1'));

    expect(withLiteracyVisitorId({ redirect: '/today' })).toEqual({
      redirect: '/today',
    });
  });
});
