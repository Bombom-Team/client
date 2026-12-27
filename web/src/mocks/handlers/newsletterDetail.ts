import { http, HttpResponse } from 'msw';
import { ENV } from '../../apis/env';
import { getMockNewsletterDetail } from '../datas/newsletterDetail';

const baseURL = ENV.baseUrl;

export const newsletterDetailHandlers = [
  http.get(`${baseURL}/newsletters/:id`, ({ params, request }) => {
    const language = new URL(request.url).searchParams.get('language');
    const detail = getMockNewsletterDetail(Number(params.id), language);

    if (!detail) {
      return new HttpResponse('Newsletter not found', { status: 404 });
    }

    return HttpResponse.json(detail);
  }),
];
