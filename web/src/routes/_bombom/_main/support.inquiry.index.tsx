import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { createFileRoute } from '@tanstack/react-router';
import { t } from 'i18next';
import { useTranslation } from 'react-i18next';
import InquiryRoomListPanel from '@/pages/support/inquiry/components/InquiryRoomListPanel';

export const Route = createFileRoute('/_bombom/_main/support/inquiry/')({
  head: () => ({
    meta: [
      { title: t('meta.title.inquiry') },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: InquiryRoomListPage,
});

/**
 * PC에서는 상위 레이아웃이 목록을 상시 노출하므로 채팅방 선택 안내만 보여준다.
 */
function InquiryRoomListPage() {
  const { t } = useTranslation();
  const device = useDevice();

  if (device === 'pc') {
    return <Container>{t('support.inquiry.selectRoom')}</Container>;
  }

  return <InquiryRoomListPanel />;
}

const Container = styled.p`
  height: 100%;

  display: flex;
  align-items: center;
  justify-content: center;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t6Regular};
`;
