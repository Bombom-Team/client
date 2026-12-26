import { theme } from '@bombom/shared/theme';
import { Select, useModal } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import { useArticleListControls } from '../../hooks/useArticleListControls';
import ArticleDeleteModal from '../ArticleDeleteModal/ArticleDeleteModal';
import SelectionControl from '../ArticleListControls/SelectionControl';
import NewsletterFilterSelect from '../NewsletterFilter/NewsletterFilterSelect';
import StorageUsageBar from '../StorageUsageBar/StorageUsageBar';
import SearchInput from '@/components/SearchInput/SearchInput';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { NewsletterFilters } from '@/types/articles';

const MAX_STORAGE_COUNT = 500;

interface MobileArticleListControlsProps {
  filters: NewsletterFilters;
  editMode: boolean;
  onEnterEditMode: () => void;
  onExitEditMode: () => void;
  onDeleteSelected: () => void;
  checkedCount: number;
  isAllSelected: boolean;
  onToggleSelectAll: () => void;
  hasBookmarkedArticles: boolean;
  totalStorageCount: number;
}

const MobileArticleListControls = ({
  filters,
  editMode,
  onEnterEditMode,
  onExitEditMode,
  onDeleteSelected,
  checkedCount,
  isAllSelected,
  onToggleSelectAll,
  hasBookmarkedArticles,
  totalStorageCount,
}: MobileArticleListControlsProps) => {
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

  const handleSearchFocus = () => {
    trackPostHogEvent('storage_search_opened', {});
  };

  const handleDeleteClick = () => {
    trackPostHogEvent('article_delete_started', {
      count: checkedCount,
      is_all: isAllSelected,
    });
    openModal();
  };

  return (
    <Container>
      <SearchInput
        placeholder={t('storage.search.placeholder')}
        value={search}
        onChange={changeSearch}
        onFocus={handleSearchFocus}
        disabled={showUnreadOnly}
      />
      <SelectRow>
        <SelectWrapper>
          <NewsletterFilterSelect filters={filters} />
        </SelectWrapper>
        <SelectWrapper>
          <Select
            options={[
              { value: 'DESC', label: t('storage.controls.sortNewest') },
              { value: 'ASC', label: t('storage.controls.sortOldest') },
            ]}
            selectedValue={sort}
            onSelectOption={changeSort}
            width="100%"
            fontSize={theme.fonts.t5Regular}
          />
        </SelectWrapper>
      </SelectRow>
      <ActionRow>
        {editMode ? (
          <SelectionControl
            editMode={editMode}
            checkedCount={checkedCount}
            isAllSelected={isAllSelected}
            onEnterEditMode={onEnterEditMode}
            onExitEditMode={onExitEditMode}
            onToggleSelectAll={onToggleSelectAll}
            onDeleteClick={handleDeleteClick}
          />
        ) : (
          <>
            <UsageBarWrapper>
              <StorageUsageBar
                cur={totalStorageCount}
                max={MAX_STORAGE_COUNT}
              />
            </UsageBarWrapper>
            <PillButtonGroup>
              <PillButton
                type="button"
                aria-pressed={showUnreadOnly}
                isActive={showUnreadOnly}
                disabled={hasSearch}
                onClick={toggleUnreadOnly}
              >
                {t('storage.controls.unreadOnly')}
              </PillButton>
              <PillButton
                type="button"
                isActive={false}
                onClick={onEnterEditMode}
              >
                {t('storage.controls.selectDelete')}
              </PillButton>
            </PillButtonGroup>
          </>
        )}
      </ActionRow>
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

export default MobileArticleListControls;

const Container = styled.div`
  margin-bottom: 4px;

  display: flex;
  gap: 12px;
  flex-direction: column;
`;

const SelectRow = styled.div`
  display: flex;
  gap: 8px;
`;

const SelectWrapper = styled.div`
  min-width: 0;
  flex: 1;
`;

// 선택 삭제를 켜고 꺼도 아래 목록이 움직이지 않도록 높이를 맞춘다
const ActionRow = styled.div`
  min-height: 36px;

  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
`;

const UsageBarWrapper = styled.div`
  display: flex;
`;

const PillButtonGroup = styled.div`
  margin-left: auto;

  display: flex;
  gap: 8px;
`;

const PillButton = styled.button<{ isActive: boolean }>`
  padding: 8px 12px;
  border: 1px solid
    ${({ theme, isActive }) =>
      isActive ? theme.colors.primaryBomBom : theme.colors.stroke};
  border-radius: 20px;

  background-color: ${({ theme }) => theme.colors.white};
  color: ${({ theme, isActive }) =>
    isActive ? theme.colors.primaryBomBom : theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4Regular};
  white-space: nowrap;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: 2px;
  }

  &:disabled {
    background-color: ${({ theme }) => theme.colors.disabledBackground};
    color: ${({ theme }) => theme.colors.textTertiary};

    cursor: not-allowed;
  }
`;
