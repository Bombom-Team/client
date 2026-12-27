import { Button, Modal, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';

interface ArticleDeleteModalProps {
  modalRef: (node: HTMLDivElement) => void;
  isOpen: boolean;
  closeModal: () => void;
  onDelete: () => void;
  hasBookmarkedArticles?: boolean;
}

const ArticleDeleteModal = ({
  modalRef,
  isOpen,
  closeModal,
  onDelete,
  hasBookmarkedArticles = false,
}: ArticleDeleteModalProps) => {
  const { t } = useTranslation();
  const device = useDevice();
  const isMobile = device === 'mobile';

  return (
    <Modal
      trackingName="article_delete"
      modalRef={modalRef}
      isOpen={isOpen}
      closeModal={closeModal}
      showCloseButton={false}
    >
      <Container isMobile={isMobile}>
        <ModalTitle>{t('storage.deleteModal.title')}</ModalTitle>

        {hasBookmarkedArticles && (
          <HighlightedWarning>
            {t('storage.deleteModal.bookmarkWarning')}
          </HighlightedWarning>
        )}

        <ModalDescription>
          {hasBookmarkedArticles
            ? t('storage.deleteModal.descriptionWithBookmark')
            : t('storage.deleteModal.description')}
        </ModalDescription>

        <ModalButtonGroup>
          <ModalButton
            isMobile={isMobile}
            onClick={() => {
              onDelete();
              closeModal();
            }}
          >
            {t('storage.deleteModal.delete')}
          </ModalButton>
          <ModalButton
            isMobile={isMobile}
            onClick={closeModal}
            variant="outlined"
          >
            {t('storage.deleteModal.cancel')}
          </ModalButton>
        </ModalButtonGroup>
      </Container>
    </Modal>
  );
};

export default ArticleDeleteModal;

const Container = styled.div<{ isMobile: boolean }>`
  width: ${({ isMobile }) => (isMobile ? '320px' : '440px')};

  display: flex;
  gap: ${({ isMobile }) => (isMobile ? '12px' : '20px')};
  flex-direction: column;
  align-items: center;
  justify-content: center;

  text-align: center;
`;

const ModalTitle = styled.h2`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t10Bold};
`;

const ModalDescription = styled.p`
  margin: 0;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const HighlightedWarning = styled.div`
  width: 100%;
  padding: 12px;
  border-radius: 8px;

  background-color: ${({ theme }) => `${theme.colors.error}20`};
  color: ${({ theme }) => theme.colors.error};
  font: ${({ theme }) => theme.fonts.t5Regular};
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
