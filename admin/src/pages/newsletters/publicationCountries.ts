export const PUBLICATION_COUNTRIES = new Map([
  ['KR', '대한민국'],
  ['US', '미국'],
  ['GB', '영국'],
  ['JP', '일본'],
  ['CN', '중국'],
  ['CA', '캐나다'],
  ['AU', '호주'],
  ['DE', '독일'],
  ['FR', '프랑스'],
]);

export const getPublicationCountryName = (code?: string) =>
  code ? (PUBLICATION_COUNTRIES.get(code) ?? code) : '미지정';
