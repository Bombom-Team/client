import { useModal, Select } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import SelectionControl from './SelectionControl';
import { useArticleListControls } from '../../hooks/useArticleListControls';
import ArticleDeleteModal from '../ArticleDeleteModal/ArticleDeleteModal';
import SearchInput from '@/components/SearchInput/SearchInput';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import StorageUsageBar from '@/pages/storage/components/StorageUsageBar/StorageUsageBar';

interface ArticleListControlsProps {
  editMode: boolean;
  onEnterEditMode: () => void;
  onExitEditMode: () => void;
  onDeleteSelected: () => void;
  checkedCount: number;
  isAllSelected: boolean;
  onToggleSelectAll: () => void;
  hasBookmarkedArticles?: boolean;
  totalStorageCount: number;
}

const ArticleListControls = ({
  editMode,
  onEnterEditMode,
  onExitEditMode,
  onDeleteSelected,
  checkedCount,
  isAllSelected,
  onToggleSelectAll,
  hasBookmarkedArticles = false,
  totalStorageCount,
}: ArticleListControlsProps) => {
  const { t } = useTranslation();
  const { modalRef, isOpen, openModal, closeModal } = useModal();
  const {
    search,
    sort,
    hasSearch,
    showUnreadOnly,
    changeSearch,
    changeSort,
    toggleUnreadOnly,
  } = useArticleListControls();

  return (
    <Container>
      <StorageSearchInput
        onFocus={() => {
          trackPostHogEvent('storage_search_opened', {});
        }}
        placeholder={t('storage.search.placeholder')}
        value={search}
        onChange={changeSearch}
        disabled={showUnreadOnly}
      />
      <SummaryBar>
        <SummaryBox>
          <SelectionControl
            editMode={editMode}
            checkedCount={checkedCount}
            isAllSelected={isAllSelected}
            onEnterEditMode={onEnterEditMode}
            onExitEditMode={onExitEditMode}
            onToggleSelectAll={onToggleSelectAll}
            onDeleteClick={() => {
              trackPostHogEvent('article_delete_started', {
                count: checkedCount,
                is_all: isAllSelected,
              });
              openModal();
            }}
          />
          <StorageUsageBarWrapper>
            <StorageUsageBar cur={totalStorageCount ?? 0} max={500} />
          </StorageUsageBarWrapper>
        </SummaryBox>

        <FilterControls>
          <UnreadFilterButton
            type="button"
            aria-pressed={showUnreadOnly}
            isActive={showUnreadOnly}
            disabled={hasSearch}
            onClick={toggleUnreadOnly}
          >
            {t('storage.controls.unreadOnly')}
          </UnreadFilterButton>
          <Select
            options={[
              { value: 'DESC', label: t('storage.controls.sortNewest') },
              { value: 'ASC', label: t('storage.controls.sortOldest') },
            ]}
            selectedValue={sort}
            onSelectOption={changeSort}
          />
        </FilterControls>
      </SummaryBar>
      <ArticleDeleteModal
        modalRef={modalRef}
        isOpen={isOpen}
        closeModal={closeModal}
        onDelete={onDeleteSelected}
        hasBookmarkedArticles={hasBookmarkedArticles}
      />
    </Container>
  );
};

export default ArticleListControls;

const Container = styled.div`
  margin-bottom: 2px;

  display: flex;
  gap: 8px;
  flex-direction: column;
`;

const StorageSearchInput = styled(SearchInput)`
  &::placeholder {
    font: ${({ theme }) => theme.fonts.t5Regular};
  }
`;

const SummaryBar = styled.div`
  width: 100%;

  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const FilterControls = styled.div`
  margin-left: auto;

  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
`;

const UnreadFilterButton = styled.button<{ isActive: boolean }>`
  width: fit-content;
  padding: 8px 16px;
  border: 1px solid
    ${({ theme, isActive }) =>
      isActive ? theme.colors.primaryBomBom : theme.colors.stroke};
  border-radius: 16px;

  background-color: ${({ theme }) => theme.colors.white};
  color: ${({ theme, isActive }) =>
    isActive ? theme.colors.primaryBomBom : theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4Regular};
  white-space: nowrap;

  transition: all 0.2s ease-in-out;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: 2px;
  }

  &:disabled {
    background-color: ${({ theme }) => theme.colors.disabledBackground};
    color: ${({ theme }) => theme.colors.textTertiary};

    border-color: ${({ theme }) => theme.colors.stroke};

    cursor: not-allowed;
  }
`;

const SummaryBox = styled.div`
  width: fit-content;

  display: flex;
  gap: 16px;
  align-items: center;
`;

const StorageUsageBarWrapper = styled.div`
  display: flex;
`;
