import { isValidKeyword } from './isValidKeyword';
import type { GetStorageArticlesParams } from '@/apis/articles/articles.api';

// 목록, 모두 선택, 필터 표시가 같은 조건을 쓰도록 실제로 적용되는 조건만 고른다.
// 검색 API는 읽음 제외와 날짜를 받지 않아, 검색 중에는 두 조건이 적용되지 않는다.
export const getAppliedArticlesQuery = ({
  keyword,
  unreadOnly,
  date,
  ...commonParams
}: GetStorageArticlesParams) =>
  isValidKeyword(keyword)
    ? ({ type: 'search', params: { keyword, ...commonParams } } as const)
    : ({
        type: 'list',
        params: { unreadOnly, date, ...commonParams },
      } as const);
