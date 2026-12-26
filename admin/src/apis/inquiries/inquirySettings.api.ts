import { fetcher } from '@bombom/shared/apis';

// TODO(BOM-1340): 백엔드 배포 후 OpenAPI 타입으로 교체
export type GetInquirySettingsResponse = {
  // 고객 문의 목록에 보여줄 기간(개월). 마지막 메시지가 이 기간 안에 있는 방만 보인다.
  visibleMonths: number;
};

export const getInquirySettings = async () => {
  return fetcher.get<GetInquirySettingsResponse>({
    path: '/inquiries/settings',
  });
};

// TODO(BOM-1340): 백엔드 배포 후 OpenAPI 타입으로 교체
// 서버는 1 미만이면 400으로 거절한다.
export type PatchInquirySettingsParams = {
  visibleMonths: number;
};

export const patchInquirySettings = async (
  params: PatchInquirySettingsParams,
) => {
  return fetcher.patch<PatchInquirySettingsParams, void>({
    path: '/inquiries/settings',
    body: params,
  });
};
