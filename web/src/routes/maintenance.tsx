import { createFileRoute } from '@tanstack/react-router';
import { t } from 'i18next';
import MaintenanceCard from '@/pages/system/components/MaintenanceCard';

export const Route = createFileRoute('/maintenance')({
  head: () => ({
    meta: [
      {
        name: 'robots',
        content: 'noindex, nofollow',
      },
      {
        title: t('meta.title.maintenance'),
      },
    ],
  }),
  component: RouteComponent,
});

function RouteComponent() {
  return <MaintenanceCard />;
}
