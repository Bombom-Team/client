import { fetcher } from '@bombom/shared/apis';
import type {
  CreateNewsletterRequest,
  Newsletter,
  NewsletterDetailStatusType,
  NewsletterDetail,
  NewsletterSortType,
  UpdateNewsletterStatusRequest,
  UpdateNewsletterRequest,
} from '@/types/newsletter';

export type GetNewslettersParams = {
  keyword?: string;
  category?: string;
  status?: NewsletterDetailStatusType;
  sort?: NewsletterSortType;
  page?: number;
  size?: number;
  previousStrategy?: string;
};

export type GetNewslettersResponse = Newsletter[];

export const getNewsletters = async (params: GetNewslettersParams = {}) => {
  return fetcher.get<GetNewslettersResponse>({
    path: '/newsletters',
    query: params,
  });
};

export const getNewsletterDetail = async (id: number) => {
  return fetcher.get<NewsletterDetail>({
    path: `/newsletters/${id}`,
  });
};
export const deleteNewsletter = async (id: number) => {
  return fetcher.delete({
    path: `/newsletters/${id}`,
  });
};

export const createNewsletter = async (data: CreateNewsletterRequest) => {
  return fetcher.post({
    path: '/newsletters',
    body: { ...data },
  });
};

export const updateNewsletter = async (data: UpdateNewsletterRequest) => {
  const { id, ...body } = data;
  return fetcher.patch({
    path: `/newsletters/${id}`,
    body,
  });
};

export const updateNewsletterStatus = async (
  data: UpdateNewsletterStatusRequest,
) => {
  const { id, ...body } = data;
  return fetcher.patch({
    path: `/newsletters/${id}/status`,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    body: body as any,
  });
};
