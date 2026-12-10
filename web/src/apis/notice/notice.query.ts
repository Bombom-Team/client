import { queryOptions } from '@tanstack/react-query';
import {
  getNotice,
  getNotices,
  getRepresentativeNotice,
  type GetNoticeParams,
  type GetNoticesParams,
  type GetRepresentativeNoticeParams,
} from './notice.api';

export const noticeQueries = {
  notices: (params: GetNoticesParams) =>
    queryOptions({
      queryKey: ['notices', params],
      queryFn: () => getNotices(params),
    }),

  notice: ({ noticeId, ...params }: GetNoticeParams) =>
    queryOptions({
      queryKey: ['notices', noticeId, params],
      queryFn: () => getNotice({ noticeId, ...params }),
    }),

  representativeNotice: (params: GetRepresentativeNoticeParams) =>
    queryOptions({
      queryKey: ['notices', 'representative', params],
      queryFn: () => getRepresentativeNotice(params),
    }),
};
