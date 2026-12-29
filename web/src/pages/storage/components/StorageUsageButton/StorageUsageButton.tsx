import { Modal, useModal } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { Info, TriangleAlert } from 'lucide-react';
import { useId } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import StorageUsageSheet from './StorageUsageSheet';
import {
  MAX_STORAGE_COUNT,
  STORAGE_WARNING_COUNT,
} from '../../constants/storage';
import { queries } from '@/apis/queries';
import { textIconSize } from '@/libs/webview/appFontScale';

interface StorageUsageButtonProps {
  onSelectDelete: () => void;
}

const StorageUsageButton = ({ onSelectDelete }: StorageUsageButtonProps) => {
  const { t } = useTranslation();
  const titleId = useId();
  const { modalRef, isOpen, openModal, closeModal } = useModal();
  const { data: storageStatistics } = useQuery(
    queries.articlesStatisticsNewsletters({}),
  );
  const totalStorageCount = storageStatistics?.totalCount;

  // 개수를 모르는 동안 0개로 보이지 않게 한다
  if (totalStorageCount === undefined) return null;

  const isNearlyFull = totalStorageCount >= STORAGE_WARNING_COUNT;
  const Icon = isNearlyFull ? TriangleAlert : Info;

  const handleSelectDelete = () => {
    closeModal();
    onSelectDelete();
  };

  return (
    <>
      <UsageButton
        type="button"
        aria-label={t('storage.usage.openLabel', {
          current: totalStorageCount,
          max: MAX_STORAGE_COUNT,
        })}
        aria-haspopup="dialog"
        isNearlyFull={isNearlyFull}
        onClick={openModal}
      >
        <span>
          <CurrentCount>{totalStorageCount}</CurrentCount> / {MAX_STORAGE_COUNT}
        </span>
        <Icon aria-hidden />
      </UsageButton>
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
          <StorageUsageSheet
            titleId={titleId}
            totalStorageCount={totalStorageCount}
            isNearlyFull={isNearlyFull}
            onSelectDelete={handleSelectDelete}
          />
        </Modal>,
        document.body,
      )}
    </>
  );
};

export default StorageUsageButton;

const UsageButton = styled.button<{ isNearlyFull: boolean }>`
  position: relative;
  margin-left: auto;
  padding: 8px 4px;

  display: flex;
  gap: 4px;
  flex-shrink: 0;
  align-items: center;

  color: ${({ theme, isNearlyFull }) =>
    isNearlyFull ? theme.colors.categoryRed : theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4Regular};
  white-space: nowrap;

  /* 보이는 크기는 그대로 두고 누르는 영역만 위아래로 넓힌다 */
  &::before {
    position: absolute;

    content: '';
    inset: -6px 0;
  }

  svg {
    ${textIconSize(16)}
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primaryBomBom};
    outline-offset: 2px;
  }
`;

const CurrentCount = styled.strong`
  font: ${({ theme }) => theme.fonts.t4Bold};
`;
