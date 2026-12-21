import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import { NOTICE_CATEGORIES, type NoticeCategory } from '../constants/notice';
import Chip from '@/components/Chip/Chip';

interface NoticeCategoryFilterProps {
  totalCount: number;
  categoryCounts: Partial<Record<NoticeCategory, number>>;
  selectedCategory?: NoticeCategory;
  onSelect: (category?: NoticeCategory) => void;
}

const NoticeCategoryFilter = ({
  totalCount,
  categoryCounts,
  selectedCategory,
  onSelect,
}: NoticeCategoryFilterProps) => {
  const { t } = useTranslation();
  const visibleCategories = NOTICE_CATEGORIES.filter(
    (category) => categoryCounts[category],
  );

  return (
    <Container role="group" aria-label={t('notice.categoryGroup')}>
      <Chip
        text={t('notice.all', { count: totalCount })}
        selected={!selectedCategory}
        onSelect={() => onSelect()}
      />
      {visibleCategories.map((category) => (
        <Chip
          key={category}
          text={`${t(`notice.categories.${category}`)} ${categoryCounts[category]}`}
          selected={selectedCategory === category}
          onSelect={() => onSelect(category)}
        />
      ))}
    </Container>
  );
};

export default NoticeCategoryFilter;

const Container = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`;
