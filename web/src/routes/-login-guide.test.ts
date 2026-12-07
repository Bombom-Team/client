import { Route } from './login-guide';

jest.mock('../pages/login/components/InAppBrowserGuide', () => ({
  __esModule: true,
  default: () => null,
}));

const VISITOR_ID = '3f2b8c1e-9a4d-4e6f-8b2a-1c3d5e7f9a0b';

const validateSearch = (search: Record<string, unknown>) => {
  const validate = Route.options.validateSearch;
  if (typeof validate !== 'function') throw new Error('validateSearch 없음');
  return validate(search);
};

describe('/login-guide search', () => {
  it('복귀 경로와 함께 UUID 형식의 lqv를 남긴다', () => {
    expect(validateSearch({ redirect: '/today', lqv: VISITOR_ID })).toEqual({
      redirect: '/today',
      lqv: VISITOR_ID,
    });
  });

  it('UUID 형식이 아닌 lqv는 버린다', () => {
    expect(validateSearch({ redirect: '/today', lqv: 'visitor-1' })).toEqual({
      redirect: '/today',
      lqv: undefined,
    });
  });
});
