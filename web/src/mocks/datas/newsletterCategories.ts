import type { components } from '@/types/openapi';

const categories = [
  { id: 1, originalName: 'IT/테크', name: 'IT/Tech' },
  { id: 2, originalName: '비즈/재테크', name: 'Business/Finance' },
  { id: 3, originalName: '문화/예술', name: 'Culture/Arts' },
  { id: 4, originalName: '시사/사회', name: 'News/Society' },
  { id: 5, originalName: '경제/재테크', name: 'Economy/Finance' },
  { id: 6, originalName: '트렌드/라이프', name: 'Trends/Lifestyle' },
  { id: 7, originalName: '취미/자기개발', name: 'Hobbies/Self-growth' },
  { id: 8, originalName: '지역/여행', name: 'Local/Travel' },
  { id: 9, originalName: '과학/환경', name: 'Science/Environment' },
  { id: 10, originalName: '리빙/인테리어', name: 'Living/Interior' },
  { id: 11, originalName: 'AI', name: 'AI' },
  { id: 12, originalName: '비즈/산업', name: 'Business/Industry' },
  { id: 13, originalName: '기술', name: 'Technology' },
  { id: 14, originalName: '경제', name: 'Economy' },
  { id: 15, originalName: '자기계발', name: 'Self-growth' },
  { id: 16, originalName: '취미/라이프', name: 'Hobbies/Lifestyle' },
  { id: 17, originalName: '커리어', name: 'Career' },
] satisfies components['schemas']['CategoryNameResponse'][];

const koreanCategories = categories.map((category) => ({
  ...category,
  name: category.originalName,
}));

export const getMockCategoryNames = (language: string | null) =>
  language === 'en' ? categories : koreanCategories;

export const getMockCategory = (
  originalName: string,
  language: string | null,
) => {
  const category = getMockCategoryNames(language).find(
    (item) => item.originalName === originalName,
  );
  if (!category)
    throw new Error(`모의 카테고리를 찾을 수 없습니다. ${originalName}`);
  return { id: category.id, name: category.name };
};
