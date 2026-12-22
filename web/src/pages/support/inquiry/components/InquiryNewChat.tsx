import { toast, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import InquiryMessageInput from './InquiryMessageInput';
import { useInquiryRoomCreateMutation } from '../hooks/useInquiryRoomCreateMutation';
import { queries } from '@/apis/queries';
import type { InquiryChatFrame } from '../types/inquiryChat';
import type { SendInquiryMessageBody } from '@/apis/inquiry/inquiry.api';

const DEFAULT_CATEGORY_NAME = '기타';

interface InquiryNewChatProps {
  layout: InquiryChatFrame;
  onCreated: (roomId: number) => void;
}

/**
 * 아직 채팅방이 생성되기 전의 새 문의 본문이다.
 * 빈 채팅방이 생기지 않도록 첫 메시지를 보낼 때 방을 만들고, 만들어진 채팅방을 onCreated로 알린다.
 */
const InquiryNewChat = ({ layout: Layout, onCreated }: InquiryNewChatProps) => {
  const { t } = useTranslation();
  const device = useDevice();
  const isMobile = device !== 'pc';
  const isMountedRef = useRef(false);
  const { data: categories, isPending: isCategoriesPending } = useQuery(
    queries.inquiryCategories(),
  );
  const { mutateAsync: mutateCreateRoom, isPending: isCreating } =
    useInquiryRoomCreateMutation();

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  /**
   * 문의 시작 단계를 줄이기 위해 카테고리를 묻지 않고 기본 카테고리로 생성한다.
   * 서버에서 기본 카테고리 이름이 바뀌어도 문의를 아예 시작할 수 없게 되지 않도록 첫 카테고리로 대체한다.
   * 실패하면 입력 내용을 유지하도록 InquiryMessageInput에 오류를 그대로 전달한다.
   */
  const handleSubmit = async (body: SendInquiryMessageBody) => {
    const defaultCategory =
      categories?.find((category) => category.name === DEFAULT_CATEGORY_NAME) ??
      categories?.[0];

    if (defaultCategory?.id === undefined) {
      toast.error(t('support.inquiry.cannotStart'));
      throw new Error('기본 문의 카테고리가 없습니다.');
    }

    const room = await mutateCreateRoom({
      categoryId: defaultCategory.id,
      ...body,
    });

    // 응답을 기다리는 동안 이 화면을 벗어났다면 만들어진 채팅방으로 끌고 가지 않는다.
    if (!isMountedRef.current || room.id === undefined) return;

    onCreated(room.id);
  };

  return (
    <Layout
      footer={
        <InquiryMessageInput
          disabled={isCategoriesPending || isCreating}
          isSubmitting={isCreating}
          onSubmit={handleSubmit}
        />
      }
    >
      <EmptyMessageArea isMobile={isMobile}>
        <EmptyMessageText>
          {t('support.inquiry.newChatGuide')}
          <br />
          {t('support.inquiry.newChatStart')}
        </EmptyMessageText>
      </EmptyMessageArea>
    </Layout>
  );
};

export default InquiryNewChat;

const EmptyMessageArea = styled.div<{ isMobile: boolean }>`
  min-height: ${({ isMobile }) => (isMobile ? '240px' : '0')};
  padding: 16px;

  display: flex;
  flex: ${({ isMobile }) => (isMobile ? 'none' : '1')};
  align-items: center;
  justify-content: center;
`;

const EmptyMessageText = styled.p`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t5Regular};
  text-align: center;
`;
