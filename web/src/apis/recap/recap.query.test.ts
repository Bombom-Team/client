import { ApiError, fetcher } from '@bombom/shared/apis';
import { QueryClient } from '@tanstack/react-query';
import { getRecap } from './recap.api';
import {
  clearRecapVisibility,
  recapQueries,
  RecapRefreshError,
} from './recap.query';
import { recapVisibilityStorage } from './recapVisibilityStorage';
import { verifyRecapMember } from './verifyRecapMember';
import { campaign } from '@/constants/recapCampaign';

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

it('상세 조회에서 회원 확인이 실패하면 이전 회원의 캐시에 남기지 않는다', async () => {
  const client = new QueryClient();
  const query = recapQueries.recap(1, params);
  jest
    .mocked(fetcher.get)
    .mockResolvedValueOnce({ reading: { articleCount: 20 } });
  jest.mocked(verifyRecapMember).mockRejectedValueOnce(new Error('계정 변경'));

  await expect(client.fetchQuery(query)).rejects.toThrow('계정 변경');
  expect(verifyRecapMember).toHaveBeenCalledWith(1);
  expect(client.getQueryData(query.queryKey)).toBeUndefined();
  client.clear();
});

describe('리캡 노출 여부', () => {
  const client = new QueryClient();
  const query = recapQueries.recapVisibility(1, period);
  const week = 7 * 24 * 60 * 60 * 1000;

  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(campaign.from);
  });

  afterEach(() => {
    client.clear();
    recapVisibilityStorage.remove();
    jest.useRealTimers();
  });

  it.each([true, false])(
    '결과가 %s이면 프로필 재확인 없이 7일 동안 재사용한다',
    async (visible) => {
      jest.mocked(fetcher.get).mockResolvedValueOnce(visible);
      await client.fetchQuery(query);
      jest.advanceTimersByTime(week - 1);
      await expect(client.fetchQuery(query)).resolves.toBe(visible);
      expect(fetcher.get).toHaveBeenCalledTimes(1);
      expect(verifyRecapMember).not.toHaveBeenCalled();

      jest.advanceTimersByTime(1);
      jest.mocked(fetcher.get).mockResolvedValueOnce(!visible);
      await expect(client.fetchQuery(query)).resolves.toBe(!visible);
      expect(fetcher.get).toHaveBeenCalledTimes(2);
    },
  );

  it.each([true, false])(
    '새로고침 후 %s를 복원해도 처음 조회한 날부터 7일 후에 다시 조회한다',
    async (visible) => {
      jest.mocked(fetcher.get).mockResolvedValueOnce(visible);
      await client.fetchQuery(query);
      client.clear();
      jest.advanceTimersByTime(week - 1);
      await expect(client.fetchQuery(query)).resolves.toBe(visible);
      expect(fetcher.get).toHaveBeenCalledTimes(1);

      jest.advanceTimersByTime(1);
      jest.mocked(fetcher.get).mockResolvedValueOnce(!visible);
      await expect(client.fetchQuery(query)).resolves.toBe(!visible);
      expect(fetcher.get).toHaveBeenCalledTimes(2);
    },
  );

  it('로그아웃 후 도착한 응답은 다시 저장하지 않는다', async () => {
    let finish: (visible: boolean) => void = jest.fn();
    const response = new Promise<boolean>((resolve) => {
      finish = resolve;
    });
    jest.mocked(fetcher.get).mockReturnValueOnce(response);
    const pending = client.fetchQuery(query);
    clearRecapVisibility(client);
    finish(true);
    await expect(pending).rejects.toThrow();
    expect(client.getQueryData(query.queryKey)).toBeUndefined();
    expect(recapVisibilityStorage.get()).toBeUndefined();
  });

  it('브라우저에서 저장소 접근을 막아도 메모리 캐시를 사용한다', async () => {
    const blocked = jest
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new DOMException('저장소 접근 차단');
      });
    try {
      jest.mocked(fetcher.get).mockResolvedValueOnce(false);
      await client.fetchQuery(query);
      await expect(client.fetchQuery(query)).resolves.toBe(false);
      expect(fetcher.get).toHaveBeenCalledTimes(1);
      expect(recapVisibilityStorage.get()).toBeUndefined();
    } finally {
      blocked.mockRestore();
    }
  });

  it('실패한 요청은 저장하지 않는다', async () => {
    jest.mocked(fetcher.get).mockRejectedValueOnce(new Error('오프라인'));
    await expect(client.fetchQuery(query)).rejects.toThrow('오프라인');
    expect(recapVisibilityStorage.get()).toBeUndefined();
  });

  it('캠페인이 끝나면 7일이 지나지 않아도 복원하지 않는다', async () => {
    jest.setSystemTime(campaign.until - 1);
    jest.mocked(fetcher.get).mockResolvedValueOnce(true);
    await client.fetchQuery(query);
    client.clear();
    jest.setSystemTime(campaign.until);
    jest.mocked(fetcher.get).mockResolvedValueOnce(false);
    await expect(client.fetchQuery(query)).resolves.toBe(false);
  });

  it('회원이나 기간이 바뀌면 다시 조회한다', async () => {
    jest
      .mocked(fetcher.get)
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(false);
    await client.fetchQuery(query);
    await expect(
      client.fetchQuery(recapQueries.recapVisibility(2, period)),
    ).resolves.toBe(false);
    await expect(
      client.fetchQuery(
        recapQueries.recapVisibility(1, { ...period, endDate: '2026-12-25' }),
      ),
    ).resolves.toBe(false);
    expect(fetcher.get).toHaveBeenCalledTimes(3);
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
