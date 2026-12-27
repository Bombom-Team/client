import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { useNewsletterCategoryName } from './useNewsletterCategoryName';
import { getCategoryNames } from '@/apis/newsletters/newsletters.api';
import { useLocale } from '@/libs/i18n/useLocale';
import type { PropsWithChildren } from 'react';

jest.mock('@/apis/newsletters/newsletters.api', () => ({
  getCategoryNames: jest.fn(),
}));
jest.mock('@/apis/queries', () => ({
  queries: jest.requireActual('@/apis/newsletters/newsletters.query')
    .newslettersQueries,
}));
jest.mock('@/libs/i18n/useLocale', () => ({ useLocale: jest.fn() }));

const renderNames = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const wrapper = ({ children }: PropsWithChildren) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return { ...renderHook(useNewsletterCategoryName, { wrapper }), client };
};

it('한국어에서는 번역을 요청하지 않고, 영어에서만 서버 이름을 사용한다', async () => {
  jest.mocked(useLocale).mockReturnValue('ko');
  jest
    .mocked(getCategoryNames)
    .mockResolvedValue([{ id: 7, originalName: '과학', name: 'Science' }]);
  const { result, rerender } = renderNames();
  expect(result.current('과학')).toBe('과학');
  expect(getCategoryNames).not.toHaveBeenCalled();

  jest.mocked(useLocale).mockReturnValue('en');
  rerender();
  await waitFor(() => expect(result.current('과학')).toBe('Science'));
  expect(result.current('미등록')).toBe('미등록');
  expect(getCategoryNames).toHaveBeenCalledWith('en');

  jest.mocked(useLocale).mockReturnValue('ko');
  rerender();
  expect(result.current('과학')).toBe('과학');
  expect(getCategoryNames).toHaveBeenCalledTimes(1);
});

it('영문 번역을 불러오지 못하면 원래 이름을 유지한다', async () => {
  jest.mocked(useLocale).mockReturnValue('en');
  jest
    .mocked(getCategoryNames)
    .mockRejectedValueOnce(new Error('Network error'));
  const { result, client } = renderNames();
  expect(result.current('경제')).toBe('경제');
  await waitFor(() => expect(client.isFetching()).toBe(0));
  expect(getCategoryNames).toHaveBeenCalledWith('en');
  expect(result.current('경제')).toBe('경제');
});
