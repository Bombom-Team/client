import { Button, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';

const MODAL_CONTENT = {
  UNSUBSCRIBE: {
    title: '구독을 취소하시겠습니까?',
    description:
      '구독을 취소하면 해당 뉴스레터의\n새로운 소식을 받아볼 수 없습니다.',
    confirmButtonText: '네, 취소할래요',
  },
  REMOVE: {
    title: '구독 취소를 완료하셨나요?',
    description:
      '취소하지 않고 목록에서 제거하면\n뉴스레터가 계속 올 수 있어요.',
    confirmButtonText: '네, 취소했어요',
  },
};

interface NewsletterUnsubscribeModalProps {
  onClose: () => void;
  onUnsubscribe: () => void;
  type: 'UNSUBSCRIBE' | 'REMOVE';
}

const NewsletterUnsubscribeModal = ({
  onClose,
  onUnsubscribe,
  type,
}: NewsletterUnsubscribeModalProps) => {
  const device = useDevice();
  const isMobile = device === 'mobile';

  return (
    <Container isMobile={isMobile}>
      <Title>{MODAL_CONTENT[type].title}</Title>

      <UnsubscribeDescription>
        {MODAL_CONTENT[type].description}
      </UnsubscribeDescription>

      <ModalButtonWrapper>
        <ModalButton
          isMobile={isMobile}
          variant="outlined"
          onClick={() => {
            onUnsubscribe();
            onClose();
          }}
        >
          {MODAL_CONTENT[type].confirmButtonText}
        </ModalButton>
        <ModalButton isMobile={isMobile} variant="outlined" onClick={onClose}>
          아니요, 유지할래요
        </ModalButton>
      </ModalButtonWrapper>
    </Container>
  );
};

export default NewsletterUnsubscribeModal;

const Container = styled.div<{ isMobile: boolean }>`
  width: 100%;

  display: flex;
  gap: ${({ isMobile }) => (isMobile ? '12px' : '20px')};
  flex-direction: column;
  align-items: center;
  justify-content: center;

  text-align: center;
`;

const Title = styled.h2`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t10Bold};
`;

const UnsubscribeDescription = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const ModalButtonWrapper = styled.div`
  width: 100%;

  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: center;
`;

const ModalButton = styled(Button)<{ isMobile: boolean }>`
  min-width: ${({ isMobile }) => (isMobile ? '120px' : '160px')};
  min-height: 48px;
  border-radius: 8px;

  font: ${({ theme }) => theme.fonts.t5Regular};

  word-break: keep-all;
`;
