import { ApiError } from '@bombom/shared/apis';
import { BOMI_NOT_FOUND_MESSAGE } from '../constants/bomiErrorMessages';

// 업로드와 저장을 한 mutation으로 묶어, 어느 요청이 실패했는지 구분한다
export class BomiImageUploadError extends Error {
  constructor(readonly original: unknown) {
    super('봄이 이미지 업로드 실패');
  }
}

interface GetBomiErrorMessageParams {
  badRequestMessage: string;
  // 400·404가 아닐 때 서버 message 앞에 붙이는 문구
  fallbackMessage: string;
}

export const getBomiErrorMessage = (
  error: unknown,
  { badRequestMessage, fallbackMessage }: GetBomiErrorMessageParams,
) => {
  if (error instanceof ApiError) {
    if (error.status === 400) return badRequestMessage;
    if (error.status === 404) return BOMI_NOT_FOUND_MESSAGE;
  }
  const detail = error instanceof Error && error.message;
  return `${fallbackMessage}${detail ? `\n${detail}` : ''}`;
};
