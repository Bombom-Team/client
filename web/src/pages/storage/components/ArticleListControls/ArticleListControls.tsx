import { useModal, Select } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import SelectionControl from './SelectionControl';
import { MAX_STORAGE_COUNT } from '../../constants/storage';
import { useArticleListControls } from '../../hooks/useArticleListControls';
import ArticleDeleteModal from '../ArticleDeleteModal/ArticleDeleteModal';
import SearchInput from '@/components/SearchInput/SearchInput';
import ToggleSwitch from '@/components/ToggleSwitch/ToggleSwitch';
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
            <StorageUsageBar
              cur={totalStorageCount ?? 0}
              max={MAX_STORAGE_COUNT}
            />
          </StorageUsageBarWrapper>
        </SummaryBox>

        <FilterControls>
          <ToggleSwitch
            size="small"
            checked={showUnreadOnly}
            disabled={hasSearch}
            onClick={toggleUnreadOnly}
          >
            <UnreadLabel>{t('storage.controls.unreadOnly')}</UnreadLabel>
          </ToggleSwitch>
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
  gap: 16px;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
`;

const UnreadLabel = styled.span`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4Regular};
  white-space: nowrap;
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
