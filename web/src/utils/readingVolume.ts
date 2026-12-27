import { t } from 'i18next';
import { campaign } from '@/constants/recapCampaign';
import { getCurrentLocale } from '@/libs/i18n/currentLocale';
import type { Period } from '@/apis/recap/recap.api';

const { charactersPerArticle, charactersPerBook } = campaign;

export const readingVolume = (count: number) => {
  const locale = getCurrentLocale();
  const total = count * charactersPerArticle;
  const books = total / charactersPerBook;
  return {
    amount: Math.round(books * 10) / 10,
    characters:
      locale === 'en'
        ? total.toLocaleString(locale)
        : `${(total / 10000).toLocaleString('ko-KR', { maximumFractionDigits: 1 })}만`,
  };
};

export const crossedMilestones = (before: number, after: number) => {
  const first = Math.floor(before / 100) + 1;
  return Array.from(
    { length: Math.floor(after / 100) - first + 1 },
    (_, i) => (first + i) * 100,
  );
};

export const articlesPerBook = Math.round(
  charactersPerBook / charactersPerArticle,
);
export const volumeBasis = () => {
  const locale = getCurrentLocale();
  return t('recap.basis', {
    issue: charactersPerArticle.toLocaleString(locale),
    book:
      locale === 'ko'
        ? charactersPerBook / 10000
        : charactersPerBook.toLocaleString(locale),
  });
};

export const communityReadingVolume = ({ startDate, endDate }: Period) => {
  const { community } = campaign;
  if (
    startDate !== community.startDate ||
    endDate !== community.endDate ||
    community.articles === 0
  )
    return null;
  return Math.round(
    (community.articles * charactersPerArticle) / charactersPerBook,
  ).toLocaleString(getCurrentLocale());
};

export const readingEncouragement = (count: number) => {
  const { articles, readers } = campaign.community;
  const ratio = (count * readers) / articles;
  if (ratio < 1) {
    const yearlyBooks = Math.round(
      (365 * charactersPerArticle) / charactersPerBook,
    );
    return [
      t('recap.daily'),
      t('recap.yearly', { books: yearlyBooks }),
    ] as const;
  }
  const year = Number(campaign.community.endDate.slice(0, 4));
  const multiple = Number(ratio.toFixed(1));
  return [
    multiple === 1 ? t('recap.average') : t('recap.multiple', { multiple }),
    t('recap.keep', { year, nextYear: year + 1 }),
  ] as const;
};
