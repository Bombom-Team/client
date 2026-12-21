import { createFileRoute } from '@tanstack/react-router';
import { t } from 'i18next';
import InAppBrowserGuide from '../pages/login/components/InAppBrowserGuide';
import { isVisitorId } from '@/utils/literacyVisitorId';

export const Route = createFileRoute('/login-guide')({
  validateSearch: (
    search: Record<string, unknown>,
  ): { redirect?: string; lqv?: string } => ({
    redirect: typeof search.redirect === 'string' ? search.redirect : undefined,
    // 외부 브라우저로 옮겨 갈 때 문해력 평가 visitorId를 주소에 남겨 두기 위한 값
    lqv: isVisitorId(search.lqv) ? search.lqv : undefined,
  }),
  head: () => ({
    meta: [
      {
        name: 'robots',
        content: 'noindex, follow',
      },
      {
        title: t('meta.title.login'),
      },
    ],
  }),
  component: InAppBrowserGuide,
});
