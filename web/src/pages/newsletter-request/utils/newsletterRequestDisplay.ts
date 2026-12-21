import type { NewsletterRequest } from '@/apis/newsletterRequests/newsletterRequests.api';

// likeCount는 좋아요 수만 센다. 화면의 "신청 N명"은 신청자 1명을 더해서 보여준다.
export const getRequestCount = (
  request: Pick<NewsletterRequest, 'likeCount'>,
) => request.likeCount + 1;
