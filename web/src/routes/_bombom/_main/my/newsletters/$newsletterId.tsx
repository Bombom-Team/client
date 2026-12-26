import { createFileRoute } from '@tanstack/react-router';
import SubscriptionDetail from '@/pages/my-page/components/SubscriptionDetail/SubscriptionDetail';

export const Route = createFileRoute(
  '/_bombom/_main/my/newsletters/$newsletterId',
)({
  component: SubscriptionDetailPage,
});

function SubscriptionDetailPage() {
  const { newsletterId } = Route.useParams();

  return <SubscriptionDetail newsletterId={Number(newsletterId)} />;
}
