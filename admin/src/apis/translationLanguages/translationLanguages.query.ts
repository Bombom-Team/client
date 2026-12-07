import { queryOptions } from '@tanstack/react-query';
import { getTranslationLanguages } from './translationLanguages.api';

export const translationLanguagesQueries = {
  list: () =>
    queryOptions({
      queryKey: ['translation-languages'],
      queryFn: getTranslationLanguages,
      staleTime: 5 * 60_000,
    }),
};
