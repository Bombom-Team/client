import { useQuery } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { MAX_STORAGE_COUNT, STORAGE_WARNING_COUNT } from '../constants/storage';
import { queries } from '@/apis/queries';

/**
 * 보관함 용량(500개)에서 실제로 차 있는 글 수를 구한다.
 *
 * 자동 삭제가 북마크한 글을 세지 않으므로 용량도 전체 글 수에서 북마크 수를 뺀다.
 * 둘 중 하나라도 모르면 틀린 숫자 대신 usedCount를 undefined로 둔다.
 */
export const useStorageUsage = () => {
  const {
    data: totalCount,
    isFetching: isTotalFetching,
    isSuccess: isTotalSuccess,
    errorUpdateCount: totalErrorCount,
    refetch: refetchTotal,
  } = useQuery({
    ...queries.articlesStatisticsNewsletters({}),
    select: (statistics) => statistics.totalCount,
  });
  const {
    data: bookmarkCount,
    isFetching: isBookmarkFetching,
    isSuccess: isBookmarkSuccess,
    errorUpdateCount: bookmarkErrorCount,
    refetch: refetchBookmark,
  } = useQuery(queries.bookmarkCount());

  const isTotalMissing = totalCount === undefined;
  const isBookmarkMissing = bookmarkCount === undefined;
  const usedCount =
    isTotalMissing || isBookmarkMissing
      ? undefined
      : Math.max(totalCount - bookmarkCount, 0);

  // 다시 요청하는 동안 isError가 풀려 안내가 사라지지 않도록, 실패한 적이 있는지로 판단한다
  const isTotalFailed =
    isTotalMissing && (isTotalSuccess || totalErrorCount > 0);
  const isBookmarkFailed =
    isBookmarkMissing && (isBookmarkSuccess || bookmarkErrorCount > 0);

  const retry = useCallback(() => {
    if (isTotalMissing) refetchTotal();
    if (isBookmarkMissing) refetchBookmark();
  }, [isTotalMissing, isBookmarkMissing, refetchTotal, refetchBookmark]);

  const isFailed = isTotalFailed || isBookmarkFailed;
  const isRetrying =
    (isTotalMissing && isTotalFetching) ||
    (isBookmarkMissing && isBookmarkFetching);

  return useMemo(
    () => ({
      usedCount,
      isNearlyFull:
        usedCount !== undefined && usedCount >= STORAGE_WARNING_COUNT,
      isExceeded: usedCount !== undefined && usedCount > MAX_STORAGE_COUNT,
      isFailed,
      isRetrying,
      retry,
    }),
    [usedCount, isFailed, isRetrying, retry],
  );
};
