import { formatMonthLabel } from '@/utils/date';
import type { Locale } from '@/libs/i18n/locale';

// 화면 언어에 맞춘 여러 달. ko: '7·9·10월', en: 'Jul, Sep, Oct'
export const formatMonthList = (months: number[], locale: Locale) =>
  locale === 'ko'
    ? `${months.join('·')}월`
    : months.map((month) => formatMonthLabel(month, locale)).join(', ');
