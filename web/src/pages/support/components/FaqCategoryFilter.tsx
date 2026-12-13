import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import type { FaqCategoryType } from '@/types/faq';

interface FaqCategoryFilterProps {
  activeCategory: FaqCategoryType | 'ALL';
  onCategoryChange: (category: FaqCategoryType | 'ALL') => void;
}

const FAQ_CATEGORIES: FaqCategoryType[] = [
  'INTRODUCTION',
  'FEATURE',
  'ACCOUNT',
  'NEWSLETTER',
  'ETC',
];

const FaqCategoryFilter = ({
  activeCategory,
  onCategoryChange,
}: FaqCategoryFilterProps) => {
  const { t } = useTranslation();
  return (
    <Container>
      <FilterButton
        type="button"
        isActive={activeCategory === 'ALL'}
        onClick={() => onCategoryChange('ALL')}
      >
        {t('support.faq.all')}
      </FilterButton>
      {FAQ_CATEGORIES.map((category) => (
        <FilterButton
          key={category}
          type="button"
          isActive={activeCategory === category}
          onClick={() => onCategoryChange(category)}
        >
          {t(`support.faq.categories.${category}`)}
        </FilterButton>
      ))}
    </Container>
  );
};

export default FaqCategoryFilter;

const Container = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`;

const FilterButton = styled.button<{ isActive: boolean }>`
  padding: 8px 12px;
  border-radius: 20px;

  background-color: ${({ isActive, theme }) =>
    isActive ? theme.colors.primaryBomBom : theme.colors.dividers};
  color: ${({ isActive, theme }) =>
    isActive ? theme.colors.white : theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4Regular};
`;
