import { InfiniteQueryObserver, QueryClient } from '@tanstack/react-query';
import { getHighlights } from './highlight.api';
import { highlightQueries } from './highlight.query';

jest.mock('./highlight.api', () => ({ getHighlights: jest.fn() }));

it('keeps loaded notes and retries the failed archive page', async () => {
  const firstNote = {
    id: 1,
    articleId: 7,
    location: {
      startOffset: 0,
      endOffset: 4,
      startXPath: '/p',
      endXPath: '/p',
    },
    color: 'yellow',
    text: 'note',
  };
  const getPage = jest.mocked(getHighlights);
  getPage
    .mockResolvedValueOnce({ content: [firstNote], totalPages: 2 })
    .mockRejectedValueOnce(new Error('Page unavailable'))
    .mockResolvedValueOnce({
      content: [{ ...firstNote, id: 2 }],
      totalPages: 2,
    });

  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const observer = new InfiniteQueryObserver(
    client,
    highlightQueries.memoArchive(7),
  );
  await observer.refetch();
  const failed = await observer.fetchNextPage();
  expect(failed.isFetchNextPageError).toBe(true);
  expect(failed.data?.pages[0]?.content).toEqual([firstNote]);

  const recovered = await observer.fetchNextPage();
  expect(recovered.data?.pageParams).toEqual([0, 1]);
  expect(recovered.hasNextPage).toBe(false);
  expect(getPage.mock.calls.map(([params]) => params.page)).toEqual([0, 1, 1]);
  client.clear();
});
