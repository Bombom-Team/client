import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import InquiryChatLayout from '@/pages/support/inquiry/components/InquiryChatLayout';
import InquiryNewChat from '@/pages/support/inquiry/components/InquiryNewChat';

export const Route = createFileRoute('/_bombom/_main/support/inquiry/new')({
  head: () => ({
    meta: [
      { title: t('meta.title.inquiry') },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: InquiryNewPage,
});

/**
 * 아직 채팅방이 생성되기 전의 새 문의 화면이다. 첫 메시지로 방이 만들어지면 그 채팅방으로 이동한다.
 */
function InquiryNewPage() {
  const navigate = useNavigate();

  const handleCreated = (roomId: number) => {
    navigate({
      to: '/support/inquiry/$roomId',
      params: { roomId: String(roomId) },
      replace: true,
    });
  };

  return (
    <InquiryNewChat layout={InquiryChatLayout} onCreated={handleCreated} />
  );
}
