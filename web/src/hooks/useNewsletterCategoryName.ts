import { useQuery } from '@tanstack/react-query';
import { useCallback } from 'react';
import { queries } from '@/apis/queries';
import { useLocale } from '@/libs/i18n/useLocale';

// 한국어 카테고리 이름만 내려주는 API에서 표시할 이름을 찾는다.
export const useNewsletterCategoryName = () => {
  const language = useLocale();
  const { data } = useQuery(queries.categoryNames(language));

  return useCallback(
    (name: string) =>
      language === 'ko'
        ? name
        : (data?.find(({ originalName }) => originalName === name)?.name ??
          name),
    [data, language],
  );
};
