import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import { NOTICE_CATEGORIES, type NoticeCategory } from '../constants/notice';

interface NoticeCategoryFilterProps {
  categoryCounts: Partial<Record<NoticeCategory, number>>;
  selectedCategory?: NoticeCategory;
  onSelect: (category?: NoticeCategory) => void;
}

const NoticeCategoryFilter = ({
  categoryCounts,
  selectedCategory,
  onSelect,
}: NoticeCategoryFilterProps) => {
  const { t } = useTranslation();
  const device = useDevice();
  const isMobile = device !== 'pc';
  const visibleCategories = NOTICE_CATEGORIES.filter(
    (category) => categoryCounts[category],
  );

  return (
    <Container
      role="group"
      aria-label={t('notice.categoryGroup')}
      isMobile={isMobile}
    >
      <FilterButton
        type="button"
        isMobile={isMobile}
        selected={!selectedCategory}
        aria-pressed={!selectedCategory}
        onClick={() => onSelect()}
      >
        {t('notice.all')}
      </FilterButton>
      {visibleCategories.map((category) => (
        <FilterButton
          key={category}
          type="button"
          isMobile={isMobile}
          selected={selectedCategory === category}
          aria-pressed={selectedCategory === category}
          onClick={() => onSelect(category)}
        >
          {t(`notice.categories.${category}`)}
        </FilterButton>
      ))}
    </Container>
  );
};

export default NoticeCategoryFilter;

// 목록 상단선을 함께 쓰고, 유형이 늘어 넘치면 가로로 스크롤한다.
// 좌우 여백은 목록 행(NoticeListItem)과 같게 해 첫 글자 위치를 맞춘다
const Container = styled.div<{ isMobile: boolean }>`
  padding: ${({ isMobile }) => (isMobile ? '0 16px 4px' : '0 24px 4px')};
  border-bottom: 1px solid ${({ theme }) => theme.colors.textPrimary};

  display: flex;
  gap: 16px;

  overflow-x: auto;

  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const FilterButton = styled.button<{ isMobile: boolean; selected: boolean }>`
  padding: 8px 0;

  flex-shrink: 0;

  color: ${({ theme, selected }) =>
    selected ? theme.colors.textPrimary : theme.colors.textTertiary};
  font: ${({ theme, isMobile, selected }) => {
    if (isMobile) return selected ? theme.fonts.t5Bold : theme.fonts.t5Regular;
    return selected ? theme.fonts.t6Bold : theme.fonts.t6Regular;
  }};
  white-space: nowrap;
`;
