import { queryOptions } from '@tanstack/react-query';
import {
  getNotices,
  getRepresentativeNotice,
  type GetNoticesParams,
  type GetRepresentativeNoticeParams,
} from './notice.api';

export const noticeQueries = {
  notices: (params: GetNoticesParams) =>
    queryOptions({
      queryKey: ['notices', params],
      queryFn: () => getNotices(params),
    }),

  representativeNotice: (params: GetRepresentativeNoticeParams) =>
    queryOptions({
      queryKey: ['notices', 'representative', params],
      queryFn: () => getRepresentativeNotice(params),
    }),
};
