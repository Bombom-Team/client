import { campaign } from '@/constants/recapCampaign';
import type { Period } from '@/apis/recap/recap.api';

const { charactersPerArticle, charactersPerBook } = campaign;

export const readingVolume = (count: number) => {
  const total = count * charactersPerArticle;
  const books = total / charactersPerBook;
  return {
    amount: books.toLocaleString('ko-KR', { maximumFractionDigits: 1 }),
    characters: `${(total / 10000).toLocaleString('ko-KR', { maximumFractionDigits: 1 })}만`,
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
export const volumeBasis = `한 편 약 ${charactersPerArticle.toLocaleString('ko-KR')}자, 책 한 권 ${charactersPerBook / 10000}만 자 기준`;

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
  ).toLocaleString('ko-KR');
};

export const readingEncouragement = (count: number) => {
  const { articles, readers } = campaign.community;
  const ratio = (count * readers) / articles;
  if (ratio < 1) {
    const yearlyBooks = Math.round(
      (365 * charactersPerArticle) / charactersPerBook,
    );
    return [
      '하루 한 편이면 충분해요.',
      `1년이면 책 약 ${yearlyBooks}권 분량이 쌓여요.`,
    ] as const;
  }
  const year = Number(campaign.community.endDate.slice(0, 4));
  const multiple = Number(ratio.toFixed(1));
  return [
    multiple === 1
      ? '봄봄 독자 평균만큼 읽었어요!'
      : `봄봄 독자 평균의 ${multiple}배를 읽었어요!`,
    `${year}년에 쌓은 읽기 습관, ${year + 1}년에도 이어가 봐요.`,
  ] as const;
};
