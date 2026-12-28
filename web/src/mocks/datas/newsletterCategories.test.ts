import { getMockCategoryNames } from './newsletterCategories';
import { getMockNewsletterDetail } from './newsletterDetail';
import { getMockNewsletterRanking } from './newsletterRanking';
import { getMockNewsletters } from './trendyNewsLetter';

it.each([
  { language: 'ko', tech: 'IT/테크', news: '시사/사회' },
  { language: 'en', tech: 'IT/Tech', news: 'News/Society' },
  { language: null, tech: 'IT/테크', news: '시사/사회' },
])(
  '모의 목록과 상세, 랭킹이 같은 언어의 카테고리를 반환한다 ($language)',
  ({ language, tech, news }) => {
    const { categories, newsletters } = getMockNewsletters(language);
    const techId = categories.find(({ name }) => name === tech)?.id;
    expect(techId).toBeDefined();
    expect(
      newsletters
        .filter((item) => item.categoryId === techId)
        .map((item) => item.newsletterId),
    ).toEqual([1, 2, 7]);

    for (const { newsletterId, categoryId, category } of newsletters) {
      expect(getMockNewsletterDetail(newsletterId, language)).toMatchObject({
        categoryId,
        category,
      });
    }

    const ranking = getMockNewsletterRanking({
      sort: 'SUBSCRIBER_COUNT',
      ageGroup: 'ALL',
      language,
    });
    expect(ranking.data[0]?.category).toBe(news);
    expect(getMockCategoryNames(language)).toContainEqual(
      expect.objectContaining({ originalName: '시사/사회', name: news }),
    );
  },
);

it.each(['ko', 'en'])(
  '화면 언어와 관계없이 발행 국가별로 목록과 카테고리를 조회한다 (%s)',
  (language) => {
    const { newsletters, categories } = getMockNewsletters(language, 'GB');
    expect(newsletters.map(({ newsletterId }) => newsletterId)).toEqual([3, 7]);
    expect(categories.map(({ id }) => id)).toEqual([
      ...new Set(newsletters.map(({ categoryId }) => categoryId)),
    ]);
    for (const { newsletterId } of newsletters) {
      expect(
        getMockNewsletterDetail(newsletterId, language)?.publicationCountry,
      ).toBe('GB');
    }
    expect(getMockNewsletters(language, 'CA')).toEqual({
      newsletters: [],
      categories: [],
    });
  },
);
