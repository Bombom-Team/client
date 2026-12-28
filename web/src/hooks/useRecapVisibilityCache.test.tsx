import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react';
import { useRecapVisibilityCache } from './useRecapVisibilityCache';
import { queries } from '@/apis/queries';
import { recapVisibilityStorage } from '@/apis/recap/recapVisibilityStorage';
import { verifyRecapMember } from '@/apis/recap/verifyRecapMember';
import { campaign } from '@/constants/recapCampaign';
import type { PropsWithChildren } from 'react';

jest.mock('@/apis/queries', () => ({
  queries: {
    ...jest.requireActual('@/apis/recap/recap.query').recapQueries,
  },
}));
jest.mock('@bombom/shared/apis', () => ({}));
jest.mock('@/apis/recap/verifyRecapMember', () => ({
  verifyRecapMember: jest.fn(),
}));

const originalChannel = window.BroadcastChannel;
const client = new QueryClient();
const wrapper = ({ children }: PropsWithChildren) => (
  <QueryClientProvider client={client}>{children}</QueryClientProvider>
);
const channel = {
  postMessage: jest.fn(),
  close: jest.fn(),
  onmessage: jest.fn(),
};

beforeEach(() => {
  jest.useFakeTimers().setSystemTime(campaign.from);
  recapVisibilityStorage.set({
    memberId: 1,
    ...campaign.period,
    visible: false,
    updatedAt: campaign.from,
  });
  window.BroadcastChannel = jest.fn().mockImplementation(() => channel);
});

afterEach(() => {
  window.BroadcastChannel = originalChannel;
  recapVisibilityStorage.remove();
  client.clear();
  jest.useRealTimers();
});

it.each([null, 2])('회원이 1에서 %s로 바뀌면 이전 캐시를 지운다', (id) => {
  const previous = queries.recapVisibility(1, campaign.period);
  const next = queries.recapVisibility(2, campaign.period);
  client.setQueryData(previous.queryKey, true);
  client.setQueryData(next.queryKey, false);
  const { rerender } = renderHook<void, number | null>(
    useRecapVisibilityCache,
    {
      wrapper,
      initialProps: 1,
    },
  );
  expect(recapVisibilityStorage.get()?.visible).toBe(false);
  rerender(id);
  expect(recapVisibilityStorage.get()).toBeUndefined();
  expect(client.getQueryData(previous.queryKey)).toBeUndefined();
  expect(client.getQueryData(next.queryKey)).toBe(false);
  expect(channel.postMessage).toHaveBeenLastCalledWith(id);
});

it.each([2, null])(
  '다른 탭에서 회원이 %s로 바뀌면 세션을 확인한다',
  async (id) => {
    const query = queries.recapVisibility(1, campaign.period);
    client.setQueryData(query.queryKey, true);
    const { unmount } = renderHook(() => useRecapVisibilityCache(1), {
      wrapper,
    });
    await channel.onmessage({ data: 1 });
    expect(verifyRecapMember).not.toHaveBeenCalled();
    expect(client.getQueryData(query.queryKey)).toBe(true);
    await channel.onmessage({ data: id });
    expect(verifyRecapMember).toHaveBeenCalledWith(1);
    expect(client.getQueryData(query.queryKey)).toBeUndefined();
    unmount();
    expect(channel.close).toHaveBeenCalledTimes(1);
  },
);

it('탭을 열어 둔 채 캠페인이 끝나면 저장한 결과를 지운다', () => {
  const query = queries.recapVisibility(1, campaign.period);
  client.setQueryData(query.queryKey, true);
  renderHook(() => useRecapVisibilityCache(1), { wrapper });
  jest.advanceTimersByTime(campaign.until - campaign.from);
  expect(client.getQueryData(query.queryKey)).toBeUndefined();
  expect(recapVisibilityStorage.get()).toBeUndefined();
});
