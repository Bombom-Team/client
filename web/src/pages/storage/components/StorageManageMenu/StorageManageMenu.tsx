import { Modal, useModal } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { Ellipsis } from 'lucide-react';
import { useId } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import StorageManageSheet from './StorageManageSheet';

interface StorageManageMenuProps {
  totalStorageCount: number;
  onEnterEditMode: () => void;
}

const StorageManageMenu = ({
  totalStorageCount,
  onEnterEditMode,
}: StorageManageMenuProps) => {
  const { t } = useTranslation();
  const titleId = useId();
  const { modalRef, isOpen, openModal, closeModal } = useModal();

  const handleSelectDelete = () => {
    closeModal();
    onEnterEditMode();
  };

  return (
    <>
      <MenuButton
        type="button"
        aria-label={t('storage.manage.title')}
        aria-haspopup="dialog"
        onClick={openModal}
      >
        <Ellipsis size={20} aria-hidden />
      </MenuButton>
      {/* 바로 가기 플로팅 버튼을 덮도록 body에 나중에 붙인다(NewsletterFilterSelect와 같은 이유) */}
      {createPortal(
        <Modal
          modalRef={modalRef}
          isOpen={isOpen}
          closeModal={closeModal}
          position="bottom"
          trackingName="storage_manage"
          aria-labelledby={titleId}
        >
          <StorageManageSheet
            titleId={titleId}
            totalStorageCount={totalStorageCount}
            onSelectDelete={handleSelectDelete}
          />
        </Modal>,
        document.body,
      )}
    </>
  );
};

export default StorageManageMenu;

const MenuButton = styled.button`
  width: 32px;
  height: 32px;
  border-radius: 8px;

  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;

  color: ${({ theme }) => theme.colors.textSecondary};

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primaryBomBom};
    outline-offset: 2px;
  }
`;
