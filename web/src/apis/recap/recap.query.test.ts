import { ApiError, fetcher } from '@bombom/shared/apis';
import { QueryClient } from '@tanstack/react-query';
import { getRecap } from './recap.api';
import { recapQueries, RecapRefreshError } from './recap.query';
import { verifyRecapMember } from './verifyRecapMember';

jest.mock('@bombom/shared/apis', () => ({
  ApiError: class extends Error {},
  fetcher: { get: jest.fn() },
}));
jest.mock('./verifyRecapMember', () => ({ verifyRecapMember: jest.fn() }));

const period = { startDate: '2026-01-01', endDate: '2026-12-26' };

const params = { ...period, language: 'ko' } as const;

it('회원과 기간이 같아도 요청 언어별로 리캡 캐시를 분리한다', async () => {
  const client = new QueryClient();
  const korean = recapQueries.recap(1, params);
  const english = recapQueries.recap(1, { ...period, language: 'en' });
  jest
    .mocked(fetcher.get)
    .mockResolvedValueOnce({ reading: { articleCount: 10 } });
  client.setQueryData(korean.queryKey, null);
  await client.fetchQuery(english);
  expect(fetcher.get).toHaveBeenCalledWith({
    path: '/members/me/recaps',
    query: { ...period, language: 'en' },
  });
  expect(client.getQueryData(korean.queryKey)).toBeNull();
  client.clear();
});

describe.each(['recap', 'recapVisibility'] as const)('%s 회원 확인', (key) => {
  it('회원 확인이 실패하면 조회 결과를 이전 회원의 캐시에 남기지 않는다', async () => {
    const client = new QueryClient();
    const query =
      key === 'recap'
        ? recapQueries.recap(1, params)
        : recapQueries.recapVisibility(1, period);
    jest
      .mocked(fetcher.get)
      .mockResolvedValueOnce(
        key === 'recap' ? { reading: { articleCount: 20 } } : true,
      );
    jest
      .mocked(verifyRecapMember)
      .mockRejectedValueOnce(new Error('계정 변경'));

    const result =
      key === 'recap'
        ? client.fetchQuery(recapQueries.recap(1, params))
        : client.fetchQuery(recapQueries.recapVisibility(1, period));
    await expect(result).rejects.toThrow('계정 변경');
    expect(verifyRecapMember).toHaveBeenCalledWith(1);
    expect(client.getQueryData(query.queryKey)).toBeUndefined();
    client.clear();
  });
});

it.each(['M003', 'OTHER'])(
  '리캡 조회의 404 응답 중 M003만 기록 부족으로 처리한다 (%s)',
  async (code) => {
    const error = Object.assign(new ApiError(404, ''), {
      status: 404,
      rawBody: { code },
    });
    jest.mocked(fetcher.get).mockRejectedValueOnce(error);
    if (code === 'M003') {
      await expect(getRecap(params)).resolves.toBeNull();
    } else {
      await expect(getRecap(params)).rejects.toBe(error);
    }
  },
);

describe('리캡 재조회', () => {
  const query = recapQueries.recap(1, params);
  const client = new QueryClient();
  const unavailable = Object.assign(new ApiError(503, ''), { status: 503 });

  beforeEach(async () => {
    jest.clearAllMocks();
    jest
      .mocked(fetcher.get)
      .mockResolvedValueOnce({ reading: { articleCount: 20 } });
    await client.fetchQuery(query);
    jest.mocked(verifyRecapMember).mockClear();
  });

  afterEach(() => client.clear());

  it('같은 회원의 기록이 있으면 일시적인 서버 오류를 구분한다', async () => {
    jest.mocked(fetcher.get).mockRejectedValueOnce(unavailable);
    await expect(client.fetchQuery(query)).rejects.toBeInstanceOf(
      RecapRefreshError,
    );
    expect(verifyRecapMember).toHaveBeenCalledWith(1);
  });

  it('재조회 중 회원을 확인하지 못하면 이전 기록을 표시하지 않는다', async () => {
    jest.mocked(fetcher.get).mockRejectedValueOnce(unavailable);
    const changed = new Error('계정 변경');
    jest.mocked(verifyRecapMember).mockRejectedValueOnce(changed);
    await expect(client.fetchQuery(query)).rejects.toBe(changed);
  });

  it('권한 오류는 일시적인 재조회 실패로 처리하지 않는다', async () => {
    const forbidden = Object.assign(new ApiError(403, ''), { status: 403 });
    jest.mocked(fetcher.get).mockRejectedValueOnce(forbidden);
    await expect(client.fetchQuery(query)).rejects.toBe(forbidden);
    expect(verifyRecapMember).not.toHaveBeenCalled();
  });
});
