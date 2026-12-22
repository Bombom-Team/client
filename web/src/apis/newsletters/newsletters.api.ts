import { fetcher } from '@bombom/shared/apis';
import type { components, operations } from '@/types/openapi';

export type Category = {
  id: number;
  name: string;
};

export type GetNewslettersResponse = {
  categories: Category[];
  newsletters: components['schemas']['NewsletterResponse'][];
};

export type GetNewslettersParams = NonNullable<
  operations['getNewsletters']['parameters']['query']
>;

export const getNewsletters = async (params: GetNewslettersParams) => {
  return await fetcher.get<GetNewslettersResponse>({
    path: '/newsletters',
    query: params,
  });
};

export type GetNewsletterDetailParams =
  operations['getNewsletterWithDetail']['parameters']['path'] &
    NonNullable<operations['getNewsletterWithDetail']['parameters']['query']>;
export type GetNewsletterWithDetailResponse =
  components['schemas']['NewsletterWithDetailResponse'];

export const getNewsletterDetail = async ({
  id,
  ...params
}: GetNewsletterDetailParams) => {
  return await fetcher.get<GetNewsletterWithDetailResponse>({
    path: `/newsletters/${id}`,
    query: params,
  });
};
