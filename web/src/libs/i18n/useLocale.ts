import { useTranslation } from 'react-i18next';
import { getCurrentLocale } from './currentLocale';

export const useLocale = () => {
  // 언어가 바뀌면 다시 렌더링되도록 i18n 변경을 구독한다
  useTranslation();

  return getCurrentLocale();
};
