import { fetcher } from '@bombom/shared/apis';

export const getTranslationLanguages = () =>
  fetcher.get<{ code: string; label: string }[]>({
    path: '/translation-languages',
  });
