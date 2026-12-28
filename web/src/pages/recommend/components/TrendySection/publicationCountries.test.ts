import { getPublicationCountries, hasFlag } from './publicationCountries';

it('발행 국가를 중복 없이 표시하고 국기 이미지가 없는 국가도 유지한다', () => {
  const list = ['US', 'KR', 'US', 'NZ', 'GB'].map((publicationCountry) => ({
    publicationCountry,
  }));
  expect(getPublicationCountries(list)).toEqual(['KR', 'US', 'GB', 'NZ']);
  expect(hasFlag('NZ')).toBe(false);
});

it('한 국가의 뉴스레터만 있으면 선택지가 하나만 남는다', () => {
  expect(
    getPublicationCountries([
      { publicationCountry: 'KR' },
      { publicationCountry: 'KR' },
    ]),
  ).toEqual(['KR']);
  expect(getPublicationCountries([])).toEqual([]);
});
