import { queryOptions } from '@tanstack/react-query';
import {
  getNotice,
  getNotices,
  getRepresentativeNotice,
  type GetNoticeParams,
  type GetNoticesParams,
} from './notice.api';

export const noticeQueries = {
  notices: (params?: GetNoticesParams) =>
    queryOptions({
      queryKey: ['notices', params],
      queryFn: () => getNotices(params ?? {}),
    }),

  notice: ({ noticeId }: GetNoticeParams) =>
    queryOptions({
      queryKey: ['notices', noticeId],
      queryFn: () => getNotice({ noticeId }),
    }),

  representativeNotice: () =>
    queryOptions({
      queryKey: ['notices', 'representative'],
      queryFn: getRepresentativeNotice,
    }),
};
