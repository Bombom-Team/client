import { Text, Button, Modal, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';

interface InquiryMessageDeleteModalProps {
  modalRef: (node: HTMLDivElement) => void;
  isOpen: boolean;
  closeModal: () => void;
  onDelete: () => void;
}

const InquiryMessageDeleteModal = ({
  modalRef,
  isOpen,
  closeModal,
  onDelete,
}: InquiryMessageDeleteModalProps) => {
  const { t } = useTranslation();
  const device = useDevice();
  const isMobile = device === 'mobile';

  const handleDeleteClick = () => {
    onDelete();
    closeModal();
  };

  return (
    <Modal
      trackingName="inquiry_delete"
      modalRef={modalRef}
      isOpen={isOpen}
      closeModal={closeModal}
      showCloseButton={false}
    >
      <Container isMobile={isMobile}>
        <ModalTitle>{t('support.inquiry.deleteModal.title')}</ModalTitle>
        <Text font={isMobile ? 't4Regular' : 't6Regular'} color="textSecondary">
          {t('support.inquiry.deleteModal.description')}
        </Text>

        <ModalButtonGroup>
          <ModalButton isMobile={isMobile} onClick={handleDeleteClick}>
            {t('support.inquiry.deleteModal.confirm')}
          </ModalButton>
          <ModalButton
            isMobile={isMobile}
            onClick={closeModal}
            variant="outlined"
          >
            {t('support.inquiry.deleteModal.cancel')}
          </ModalButton>
        </ModalButtonGroup>
      </Container>
    </Modal>
  );
};

export default InquiryMessageDeleteModal;

const Container = styled.div<{ isMobile: boolean }>`
  display: flex;
  gap: ${({ isMobile }) => (isMobile ? '12px' : '20px')};
  flex-direction: column;
  align-items: center;
  justify-content: center;

  text-align: center;
`;

const ModalTitle = styled.h2`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t8Bold};
`;

const ModalButtonGroup = styled.div`
  display: flex;
  gap: 12px;
  justify-content: center;
`;

const ModalButton = styled(Button)<{ isMobile: boolean }>`
  width: ${({ isMobile }) => (isMobile ? '80px' : '160px')};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;
