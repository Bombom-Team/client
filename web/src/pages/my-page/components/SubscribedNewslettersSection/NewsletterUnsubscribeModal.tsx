import { Button, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';

const MODAL_CONTENT_KEY = {
  UNSUBSCRIBE: 'unsubscribe',
  REMOVE: 'remove',
} as const;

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
        <ModalButton
          isMobile={isMobile}
          variant="outlined"
          onClick={() => {
            onUnsubscribe();
            onClose();
          }}
        >
          {t(`my.subscriptions.modal.${MODAL_CONTENT_KEY[type]}.confirm`)}
        </ModalButton>
        <ModalButton isMobile={isMobile} variant="outlined" onClick={onClose}>
          {t('my.subscriptions.keep')}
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
