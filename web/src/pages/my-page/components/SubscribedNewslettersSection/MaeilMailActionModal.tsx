import { Button, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';

interface MaeilMailActionModalProps {
  name: string;
  onEdit: () => void;
  onUnsubscribe: () => void;
  onClose: () => void;
}

// 매일메일은 봄봄 안에서 구독 분야 수정과 취소를 모두 할 수 있어, 줄을 누르면 둘 중 하나를 고르게 한다
const MaeilMailActionModal = ({
  name,
  onEdit,
  onUnsubscribe,
  onClose,
}: MaeilMailActionModalProps) => {
  const { t } = useTranslation();
  const device = useDevice();
  const isMobile = device === 'mobile';

  return (
    <Container isMobile={isMobile}>
      <Title>{name}</Title>
      <ButtonList>
        <ModalButton isMobile={isMobile} variant="outlined" onClick={onEdit}>
          {t('my.maeilMail.editTitle')}
        </ModalButton>
        <ModalButton
          isMobile={isMobile}
          variant="outlined"
          onClick={onUnsubscribe}
        >
          {t('my.subscriptions.unsubscribe')}
        </ModalButton>
        <ModalButton isMobile={isMobile} variant="outlined" onClick={onClose}>
          {t('my.subscriptions.close')}
        </ModalButton>
      </ButtonList>
    </Container>
  );
};

export default MaeilMailActionModal;

const Container = styled.div<{ isMobile: boolean }>`
  width: 100%;

  display: flex;
  gap: ${({ isMobile }) => (isMobile ? '12px' : '20px')};
  flex-direction: column;
  align-items: center;

  text-align: center;

  word-break: keep-all;
`;

const Title = styled.h2`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t10Bold};
`;

const ButtonList = styled.div`
  width: 100%;

  display: flex;
  gap: 12px;
  flex-direction: column;
  align-items: center;
`;

const ModalButton = styled(Button)<{ isMobile: boolean }>`
  min-width: ${({ isMobile }) => (isMobile ? '160px' : '200px')};
  min-height: 48px;
  border-radius: 8px;

  font: ${({ theme }) => theme.fonts.t5Regular};
`;
