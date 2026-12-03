import { createStorage } from '@/utils/localStorage';

export const visitorIdStorage = createStorage<string>(
  'bombom-literacy-visitor-id',
);

// 인앱브라우저에서 외부 브라우저로 넘어갈 때 visitorId를 실어 보내는 주소 파라미터
export const LITERACY_VISITOR_ID_PARAM = 'lqv';
