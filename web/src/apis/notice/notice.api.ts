import { fetcher } from '@bombom/shared/apis';
import type { components, operations } from '@/types/openapi';

export type GetNoticesParams = components['schemas']['Pageable'] &
  Pick<operations['getNotices']['parameters']['query'], 'language'>;
export type GetNoticesResponse = components['schemas']['PageNoticeResponse'];
export type NoticeResponse = components['schemas']['NoticeResponse'];

export const getNotices = async (params: GetNoticesParams) => {
  return await fetcher.get<GetNoticesResponse>({
    path: '/notices',
    query: params,
  });
};

export type GetNoticeParams = operations['getNotice']['parameters']['path'] &
  NonNullable<operations['getNotice']['parameters']['query']>;
export type GetNoticeResponse = NoticeResponse;

// 비공개·삭제된 공지는 서버가 404를 반환한다
export const getNotice = async ({ noticeId, ...params }: GetNoticeParams) => {
  return await fetcher.get<GetNoticeResponse>({
    path: `/notices/${noticeId}`,
    query: params,
  });
};

export type GetRepresentativeNoticeParams = NonNullable<
  operations['getRepresentativeNotice']['parameters']['query']
>;

// 대표 공지 1건 조회 — 대표 미지정 시 서버가 204를 반환하므로 null로 변환 (상단바 미노출)
export const getRepresentativeNotice = async (
  params: GetRepresentativeNoticeParams,
): Promise<NoticeResponse | null> => {
  const response = await fetcher.get<NoticeResponse>({
    path: '/notices/representative',
    query: params,
  });
  return response ?? null;
};
