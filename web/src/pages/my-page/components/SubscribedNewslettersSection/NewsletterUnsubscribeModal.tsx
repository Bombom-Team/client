import { Button, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';

const MODAL_CONTENT_KEY = {
  UNSUBSCRIBE: 'unsubscribe',
  MANUAL: 'manual',
  REMOVE: 'remove',
  UNSUPPORTED: 'unsupported',
} as const;

interface NewsletterUnsubscribeModalProps {
  onClose: () => void;
  onConfirm: () => void;
  // MANUAL에서 이미 메일 등으로 취소한 사용자가 목록 제거로 넘어갈 때
  onAlreadyDone?: () => void;
  type: keyof typeof MODAL_CONTENT_KEY;
}

const NewsletterUnsubscribeModal = ({
  onClose,
  onConfirm,
  onAlreadyDone,
  type,
}: NewsletterUnsubscribeModalProps) => {
  const { t } = useTranslation();
  const device = useDevice();
  const isMobile = device === 'mobile';

  return (
    <Container isMobile={isMobile}>
      <Title>
        {t(`my.subscriptions.modal.${MODAL_CONTENT_KEY[type]}.title`)}
      </Title>

      <UnsubscribeDescription>
        {t(`my.subscriptions.modal.${MODAL_CONTENT_KEY[type]}.description`)}
      </UnsubscribeDescription>

      <ModalButtonWrapper>
        <ModalButton isMobile={isMobile} variant="outlined" onClick={onConfirm}>
          {t(`my.subscriptions.modal.${MODAL_CONTENT_KEY[type]}.confirm`)}
        </ModalButton>
        {/* 안내만 하는 UNSUPPORTED는 확인 버튼 하나만 둔다 */}
        {type === 'MANUAL' && (
          <ModalButton
            isMobile={isMobile}
            variant="outlined"
            onClick={onAlreadyDone}
          >
            {t('my.subscriptions.modal.manual.alreadyDone')}
          </ModalButton>
        )}
        {(type === 'UNSUBSCRIBE' || type === 'REMOVE') && (
          <ModalButton isMobile={isMobile} variant="outlined" onClick={onClose}>
            {t('my.subscriptions.keep')}
          </ModalButton>
        )}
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

  word-break: keep-all;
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
