import styled from '@emotion/styled';
import { ArrowDownUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useArticleListControls } from '../../hooks/useArticleListControls';
import NewsletterFilterSelect from '../NewsletterFilter/NewsletterFilterSelect';
import SearchInput from '@/components/SearchInput/SearchInput';
import ToggleSwitch from '@/components/ToggleSwitch/ToggleSwitch';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { NewsletterFilters } from '@/types/articles';

interface MobileArticleListControlsProps {
  filters: NewsletterFilters;
}

const MobileArticleListControls = ({
  filters,
}: MobileArticleListControlsProps) => {
  const { t } = useTranslation();
  const {
    search,
    sort,
    hasSearch,
    showUnreadOnly,
    changeSearch,
    applySearch,
    changeSort,
    toggleUnreadOnly,
  } = useArticleListControls();

  const sortLabel =
    sort === 'DESC'
      ? t('storage.controls.sortNewest')
      : t('storage.controls.sortOldest');

  const handleSearchFocus = () => {
    trackPostHogEvent('storage_search_opened', {});
  };

  const handleSortClick = () => {
    changeSort(sort === 'DESC' ? 'ASC' : 'DESC');
  };

  return (
    <Container>
      <SearchInput
        placeholder={t('storage.search.placeholder')}
        value={search}
        onChange={changeSearch}
        onFocus={handleSearchFocus}
        disabled={showUnreadOnly}
        // 입력하자마자 글 삭제로 넘어가도 검색한 글만 고르게, 입력창 밖을 누르면 바로 적용한다
        onBlur={applySearch}
      />
      <FilterRow>
        <NewsletterFilterSelect filters={filters} />
        <ViewControls>
          <ToggleSwitch
            size="small"
            checked={showUnreadOnly}
            disabled={hasSearch}
            onClick={toggleUnreadOnly}
          >
            <UnreadLabel>{t('storage.controls.unreadOnly')}</UnreadLabel>
          </ToggleSwitch>
          <SortButton
            type="button"
            aria-label={t('storage.controls.sortLabel', {
              value: sortLabel,
            })}
            onClick={handleSortClick}
          >
            {sortLabel}
            <ArrowDownUp size={14} aria-hidden />
          </SortButton>
        </ViewControls>
      </FilterRow>
    </Container>
  );
};

export default MobileArticleListControls;

const Container = styled.div`
  margin-bottom: 4px;

  display: flex;
  gap: 8px;
  flex-direction: column;
`;

const FilterRow = styled.div`
  min-height: 36px;

  display: flex;
  gap: 16px;
  align-items: center;
  justify-content: space-between;
`;

const ViewControls = styled.div`
  display: flex;
  gap: 16px;
  flex-shrink: 0;
  align-items: center;
`;

const UnreadLabel = styled.span`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4Regular};
  white-space: nowrap;
`;

const SortButton = styled.button`
  padding: 8px 0;

  display: flex;
  gap: 4px;
  align-items: center;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4Regular};
  white-space: nowrap;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primaryBomBom};
    outline-offset: 2px;
  }
`;
