import { createLeagueGemSvg, type LeagueGemPart } from './leagueGem';
import { LEAGUE_TIERS } from '@/constants/league';

const GEM_PARTS: LeagueGemPart[] = ['icon', 'whole', 'body', 'table', 'spark'];

const parseSvg = (svg: string) =>
  new DOMParser().parseFromString(svg, 'image/svg+xml');

describe('createLeagueGemSvg', () => {
  const cases = LEAGUE_TIERS.flatMap((tier) =>
    GEM_PARTS.map((part) => ({ tier, part })),
  );

  it.each(cases)(
    '$tier 보석의 $part 그림을 만들면 잘라 낼 윤곽을 빠짐없이 한 번씩 정의한다',
    ({ tier, part }) => {
      const svg = parseSvg(createLeagueGemSvg(tier, part));
      const clipIds = Array.from(
        svg.querySelectorAll('clipPath'),
        ({ id }) => `url(#${id})`,
      );
      const usedClipIds = Array.from(
        svg.querySelectorAll('[clip-path]'),
        (element) => element.getAttribute('clip-path'),
      );

      expect(svg.querySelector('parsererror')).toBeNull();
      expect(new Set(clipIds).size).toBe(clipIds.length);
      expect(clipIds).toEqual(expect.arrayContaining(usedClipIds));
    },
  );
});
