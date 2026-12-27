import { ApiError, fetcher } from '@bombom/shared/apis';
import type { Locale } from '@/libs/i18n/locale';
import type { components, operations } from '@/types/openapi';

export type Period = operations['checkVisibility']['parameters']['query'];
export type GetRecapParams =
  operations['summarizeRecap']['parameters']['query'] & {
    language: Locale;
  };

// 서버 명세에는 응답 필드가 모두 선택 사항으로 표시되지만, 실제로 null이 가능한 값은 두 필드다.
type RecapFields<T> = T extends object
  ? {
      [K in keyof T]-?: K extends 'imageUrl' | 'categoryId'
        ? NonNullable<T[K]> | null
        : RecapFields<NonNullable<T[K]>>;
    }
  : T;

export type Recap = RecapFields<components['schemas']['RecapResponse']>;

export const getRecap = async (query: GetRecapParams) => {
  try {
    return await fetcher.get<Recap>({ path: '/members/me/recaps', query });
  } catch (error) {
    if (
      error instanceof ApiError &&
      error.status === 404 &&
      error.rawBody?.code === 'M003'
    )
      return null;
    throw error;
  }
};
export const getRecapVisibility = (query: Period) =>
  fetcher.get<boolean>({ path: '/members/me/recaps/visibility', query });
