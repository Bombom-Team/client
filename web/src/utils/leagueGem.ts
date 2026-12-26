import { LEAGUE_TIER_COLORS } from '@/constants/league';
import { getLeagueTierLevel } from '@/utils/leagueTier';
import type { LeagueTier } from '@/apis/league/league.api';

// icon은 바닥 그림자까지 그린 아이콘이고, 나머지는 승급 연출에서 따로 움직이는 부분이다.
export type LeagueGemPart = 'icon' | 'whole' | 'body' | 'table' | 'spark';

interface GemShape {
  outline: string;
  // 빛을 받는 왼쪽 면
  lightFace: string;
  // 가운데 평평한 면
  table: string;
  // 둥근 보석의 테두리를 나눈 칸 수
  ringSegments?: number;
}

// 확정한 '납작한 보석' 배지. 120×120 좌표로 그린다.
const GEM_SHAPES: Record<LeagueTier, GemShape> = {
  SPROUT: {
    outline:
      'M60 10C86 34 98 56 92 80 86 100 72 108 60 108 48 108 34 100 28 80 22 56 34 34 60 10Z',
    lightFace: 'M60 10C34 34 22 56 28 80 34 100 48 108 60 108Z',
    table: 'M60 28C46 44 40 58 43 74 46 86 53 92 60 92Z',
  },
  SILVER: {
    outline: 'M60 14a46 46 0 1 1-.1 0Z',
    lightFace: 'M60 14a46 46 0 0 0 0 92Z',
    table: 'M60 36a24 24 0 1 1-.1 0Z',
    ringSegments: 8,
  },
  GOLD: {
    outline:
      'M38 16H82Q102 16 102 36V84Q102 104 82 104H38Q18 104 18 84V36Q18 16 38 16Z',
    lightFace: 'M38 16H82Q102 16 102 36L60 60 18 36Q18 16 38 16Z',
    table:
      'M46 38H74Q82 38 82 46V74Q82 82 74 82H46Q38 82 38 74V46Q38 38 46 38Z',
  },
  PLATINUM: {
    outline: 'M60 10L100 24V58C100 84 84 100 60 110 36 100 20 84 20 58V24Z',
    lightFace: 'M60 10L20 24V58C20 84 36 100 60 110Z',
    table: 'M60 32L80 39V60C80 74 72 83 60 88 48 83 40 74 40 60V39Z',
  },
  EMERALD: {
    outline: 'M42 14H78L94 30V90L78 106H42L26 90V30Z',
    lightFace: 'M42 14H78L94 30 60 60 26 30Z',
    table: 'M48 34H72L78 40V80L72 86H48L42 80V40Z',
  },
  RUBY: {
    outline: 'M60 10L102 34V86L60 110 18 86V34Z',
    lightFace: 'M60 10L18 34V86L60 60Z',
    table: 'M60 36L81 48V72L60 84 39 72V48Z',
  },
  VIBRANIUM: {
    outline: 'M60 8L98 40 86 106H34L22 40Z',
    lightFace: 'M60 8L22 40 34 106 60 60Z',
    table: 'M60 34L78 50 72 86H48L42 50Z',
  },
  DIAMOND: {
    outline: 'M34 22H86L106 46 60 110 14 46Z',
    lightFace: 'M34 22H86L106 46H14Z',
    table: 'M46 22L38 46H82L74 22Z',
  },
};

const VIEW_BOX_SIZE = 120;
const CENTER = VIEW_BOX_SIZE / 2;
const RING_OUTER_RADIUS = 46;
const RING_INNER_RADIUS = 24;
const FIRST_SPARKLING_TIER: LeagueTier = 'PLATINUM';

const formatPoint = (angle: number, radius: number) =>
  `${(CENTER + Math.cos(angle) * radius).toFixed(2)} ${(CENTER + Math.sin(angle) * radius).toFixed(2)}`;

const createRing = (segments: number, light: string, dark: string) =>
  Array.from({ length: segments }, (_, index) => {
    const start = (index / segments) * Math.PI * 2;
    const end = ((index + 1) / segments) * Math.PI * 2;
    const isDark = index % 2 === 1;

    return `<path d="M${formatPoint(start, RING_OUTER_RADIUS)} L${formatPoint(end, RING_OUTER_RADIUS)} L${formatPoint(end, RING_INNER_RADIUS)} L${formatPoint(start, RING_INNER_RADIUS)}Z" fill="${isDark ? dark : light}" fill-opacity="${isDark ? 0.35 : 0.45}"/>`;
  }).join('');

export const createLeagueGemSvg = (
  tier: LeagueTier,
  part: LeagueGemPart = 'icon',
  size: number = VIEW_BOX_SIZE,
) => {
  const { main, light, dark } = LEAGUE_TIER_COLORS[tier];
  const { outline, lightFace, table, ringSegments = 0 } = GEM_SHAPES[tier];

  const shadow = `<ellipse cx="60" cy="113" rx="30" ry="4" fill="#000" opacity=".1"/>`;
  const shell = `<path d="${outline}" fill="${dark}" stroke="${dark}" stroke-width="8" stroke-linejoin="round" transform="translate(0 3)"/><path d="${outline}" fill="${main}" stroke="${main}" stroke-width="8" stroke-linejoin="round"/>`;
  const face = `<path d="${lightFace}" fill="${light}" opacity=".55"/>${createRing(ringSegments, light, dark)}`;
  const tableFace = `<path d="${table}" fill="#fff" opacity=".28"/><path d="${table}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>`;
  const topBand = `<path d="M0 0H120V38Q60 52 0 40Z" fill="#fff" opacity=".12"/>`;
  const neon =
    tier === 'VIBRANIUM'
      ? `<path d="${outline}" fill="none" stroke="${light}" stroke-width="2.2" stroke-opacity=".9"/>`
      : '';
  const highlight = `<ellipse cx="42" cy="34" rx="9" ry="5" fill="#fff" opacity=".75" transform="rotate(-35 42 34)"/>`;
  const spark =
    getLeagueTierLevel(tier) >= getLeagueTierLevel(FIRST_SPARKLING_TIER)
      ? `<path d="M96 16c.6 3.4 1.4 4.2 4.8 4.8-3.4.6-4.2 1.4-4.8 4.8-.6-3.4-1.4-4.2-4.8-4.8 3.4-.6 4.2-1.4 4.8-4.8Z" fill="#fff" stroke="${dark}" stroke-width=".8"/>`
      : '';

  const createClipped = (content: string) =>
    `<g clip-path="url(#outline)">${content}</g>`;
  const whole = `${shell}${createClipped(`${face}${tableFace}${topBand}`)}${neon}${highlight}${spark}`;

  const partContents: Record<LeagueGemPart, string> = {
    icon: `${shadow}${whole}`,
    whole,
    body: `${shell}${createClipped(`${face}${topBand}`)}${neon}${highlight}`,
    // 켜질 때 더 밝게 보이도록 흰 면을 한 번 더 얹는다.
    table: createClipped(
      `${tableFace}<path d="${table}" fill="#fff" opacity=".22"/>`,
    ),
    spark,
  };

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEW_BOX_SIZE} ${VIEW_BOX_SIZE}" width="${size}" height="${size}"><defs><clipPath id="outline"><path d="${outline}"/></clipPath></defs>${partContents[part]}</svg>`;
};

export const createSvgUrl = (svg: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

const gemUrls = new Map<LeagueTier, string>();

// 목록마다 여러 번 쓰이므로 단계별로 한 번만 만든다.
export const getLeagueGemUrl = (tier: LeagueTier) => {
  const cachedUrl = gemUrls.get(tier);
  if (cachedUrl) return cachedUrl;

  const url = createSvgUrl(createLeagueGemSvg(tier));
  gemUrls.set(tier, url);
  return url;
};
