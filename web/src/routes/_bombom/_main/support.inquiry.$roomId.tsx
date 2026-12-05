import { createFileRoute } from '@tanstack/react-router';
import InquiryChatLayout from '@/pages/support/inquiry/components/InquiryChatLayout';
import InquiryChatRoom from '@/pages/support/inquiry/components/InquiryChatRoom';

export const Route = createFileRoute('/_bombom/_main/support/inquiry/$roomId')({
  head: () => ({
    meta: [
      { title: '봄봄 | 1:1 채팅 문의' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: InquiryRoomDetailPage,
});

function InquiryRoomDetailPage() {
  const { roomId } = Route.useParams();

  return <InquiryChatRoom roomId={Number(roomId)} layout={InquiryChatLayout} />;
}
