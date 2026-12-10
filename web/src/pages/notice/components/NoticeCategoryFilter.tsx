import styled from '@emotion/styled';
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
  const visibleCategories = NOTICE_CATEGORIES.filter(
    (category) => categoryCounts[category],
  );

  return (
    <Container role="group" aria-label="공지 카테고리">
      <Chip
        text={`전체 ${totalCount}`}
        selected={!selectedCategory}
        onSelect={() => onSelect()}
      />
      {visibleCategories.map((category) => (
        <Chip
          key={category}
          text={`${category} ${categoryCounts[category]}`}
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
