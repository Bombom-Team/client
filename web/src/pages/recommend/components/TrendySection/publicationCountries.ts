import type { KO_RECOMMEND } from '@/libs/i18n/locales/ko/recommend';
import type { Newsletter } from '@/types/newsletter';

type FlagCountry = Exclude<keyof typeof KO_RECOMMEND.trendy.countries, 'all'>;

const flagCountries: readonly FlagCountry[] = [
  'KR',
  'US',
  'GB',
  'JP',
  'CN',
  'CA',
  'AU',
  'DE',
  'FR',
];

export const hasFlag = (country: string): country is FlagCountry =>
  flagCountries.some((code) => code === country);

export const getPublicationCountries = (
  newsletters: Pick<Newsletter, 'publicationCountry'>[],
) => {
  const countries = new Set(
    newsletters
      .map(({ publicationCountry }) => publicationCountry)
      .filter((code) => /^[A-Z]{2}$/.test(code)),
  );
  return [
    ...flagCountries.filter((code) => countries.has(code)),
    ...Array.from(countries)
      .filter((code) => !hasFlag(code))
      .sort(),
  ];
};
