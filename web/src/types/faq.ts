export type FaqCategoryType =
  | 'INTRODUCTION'
  | 'FEATURE'
  | 'ACCOUNT'
  | 'NEWSLETTER'
  | 'ETC';

export interface Faq {
  faqId: number;
  question: string;
  answer: string;
  categoryName: string;
}
