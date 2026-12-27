import { http, HttpResponse } from 'msw';
import { ENV } from '../../apis/env';
import { getMockNewsletterRanking } from '../datas/newsletterRanking';
import type {
  NewsletterRankingAgeGroup,
  NewsletterRankingSort,
} from '@/apis/newsletters/newsletters.api';

const baseURL = ENV.baseUrl;

export const newsletterRankingHandlers = [
  http.get(`${baseURL}/newsletters/ranking`, ({ request }) => {
    const { searchParams } = new URL(request.url);

    return HttpResponse.json(
      getMockNewsletterRanking({
        language: searchParams.get('language'),
        sort: searchParams.get('sort') as NewsletterRankingSort,
        ageGroup: searchParams.get('ageGroup') as NewsletterRankingAgeGroup,
      }),
    );
  }),
];
