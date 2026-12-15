import { createFileRoute } from '@tanstack/react-router';
import { t } from 'i18next';
import NewsletterRequestFunnel from '@/pages/newsletter-request/components/NewsletterRequestFunnel';

export const Route = createFileRoute('/_bombom/newsletter-requests_/new')({
  head: () => ({
    meta: [
      { title: t('meta.title.newsletterRequestNew') },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: NewsletterRequestNewPage,
});

function NewsletterRequestNewPage() {
  return <NewsletterRequestFunnel />;
}
