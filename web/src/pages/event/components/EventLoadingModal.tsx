import { Button } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';

interface EventLoadingModalProps {
  closeModal: () => void;
}

const EventLoadingModal = ({ closeModal }: EventLoadingModalProps) => {
  const { t } = useTranslation();
  return (
    <Container>
      <ContentWrapper>
        <Title>{t('event.loadingModal.title')}</Title>

        <Description>{t('event.loadingModal.description')}</Description>
        <ConfirmButton onClick={closeModal}>{t('event.close')}</ConfirmButton>
      </ContentWrapper>
    </Container>
  );
};

export default EventLoadingModal;

const Container = styled.div`
  width: 100%;

  display: flex;
  gap: 12px;
  flex-direction: column;
  align-items: center;
`;

const ContentWrapper = styled.div`
  width: 100%;
  min-width: 264px;
  padding: 0 8px;

  display: flex;
  gap: 24px;
  flex-direction: column;
  align-items: center;
`;

const Title = styled.h3`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t10Bold};
  text-align: center;
`;

const Description = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t7Regular};
  text-align: center;
`;

const ConfirmButton = styled(Button)`
  width: 100%;
  max-width: 200px;

  font: ${({ theme }) => theme.fonts.t6Regular};
`;
