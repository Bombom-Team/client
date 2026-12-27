import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { KO_NEWSLETTER_CATEGORY } from '@/libs/i18n/locales/ko/newsletterCategory';

type NewsletterCategoryName = keyof typeof KO_NEWSLETTER_CATEGORY;

const isNewsletterCategoryName = (
  name: string,
): name is NewsletterCategoryName =>
  Object.hasOwn(KO_NEWSLETTER_CATEGORY, name);

// 서버 카테고리 이름은 필터 비교에 그대로 쓰고, 화면에 보일 때만 화면 언어로 바꾼다
// 번역에 없는 카테고리는 서버 이름을 그대로 보여준다
export const useNewsletterCategoryName = () => {
  const { t } = useTranslation();

  return useCallback(
    (name: string) =>
      isNewsletterCategoryName(name) ? t(`newsletterCategory.${name}`) : name,
    [t],
  );
};
