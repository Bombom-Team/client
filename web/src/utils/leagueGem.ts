import { LEAGUE_TIER_COLORS, type LeagueTierColors } from '@/constants/league';
import { getLeagueTierLevel } from '@/utils/leagueTier';
import type { LeagueTier } from '@/apis/league/league.api';

// icon은 바닥 그림자까지 그린 아이콘이고, 나머지는 승급 연출에서 따로 움직이는 부분이다.
export type LeagueGemPart = 'icon' | 'whole' | 'body' | 'table' | 'spark';

// 120×120 좌표
type GemPoint = [number, number];

interface GemFace {
  path: string;
  tone: 'light' | 'dark';
  opacity: number;
}

// 밑면과 테두리를 따로 가진 한 덩어리. 보석 몸통도 날개의 깃 하나도 같은 방식으로 그린다.
interface GemPiece {
  outline: string;
  // 빛을 받거나 그늘진 면
  faces: GemFace[];
  edgeWidth?: number;
}

interface GemHighlight {
  center: GemPoint;
  radius: GemPoint;
  angle: number;
}

interface GemShape extends GemPiece {
  // 가운데 평평한 면
  table: string;
  // 보석 뒤에 펼친 깃. 맨 뒤에 있는 깃부터 적는다.
  feathers?: GemPiece[];
  // 왼쪽 위에 맺힌 빛
  highlight?: GemHighlight;
  // 반짝이는 별의 위쪽 끝
  sparkTop?: GemPoint;
}

const createLightFace = (path: string): GemFace => ({
  path,
  tone: 'light',
  opacity: 0.55,
});

const FEATHER_EDGE_WIDTH = 4.2;

// 확정한 '납작한 보석' 배지. 120×120 좌표로 그린다.
const GEM_SHAPES: Record<LeagueTier, GemShape> = {
  SPROUT: {
    outline:
      'M60 10C86 34 98 56 92 80 86 100 72 108 60 108 48 108 34 100 28 80 22 56 34 34 60 10Z',
    faces: [createLightFace('M60 10C34 34 22 56 28 80 34 100 48 108 60 108Z')],
    table: 'M60 28C46 44 40 58 43 74 46 86 53 92 60 92Z',
  },
  SILVER: {
    outline: 'M60 9L104 59 60 109 16 59Z',
    faces: [
      { path: 'M60 9L16 59H60Z', tone: 'light', opacity: 0.6 },
      { path: 'M60 9L104 59H60Z', tone: 'light', opacity: 0.22 },
      { path: 'M60 109L16 59H60Z', tone: 'dark', opacity: 0.1 },
      { path: 'M60 109L104 59H60Z', tone: 'dark', opacity: 0.3 },
    ],
    table: 'M60 35L81 59 60 83 39 59Z',
    highlight: { center: [42, 37], radius: [9, 5], angle: -48 },
  },
  GOLD: {
    outline:
      'M38 16H82Q102 16 102 36V84Q102 104 82 104H38Q18 104 18 84V36Q18 16 38 16Z',
    faces: [
      createLightFace('M38 16H82Q102 16 102 36L60 60 18 36Q18 16 38 16Z'),
    ],
    table:
      'M46 38H74Q82 38 82 46V74Q82 82 74 82H46Q38 82 38 74V46Q38 38 46 38Z',
  },
  PLATINUM: {
    outline: 'M60 14L84 46 60 108 36 46Z',
    edgeWidth: 6,
    faces: [
      { path: 'M60 14L36 46H60Z', tone: 'light', opacity: 0.7 },
      { path: 'M60 14L84 46H60Z', tone: 'light', opacity: 0.26 },
      { path: 'M36 46H60V108Z', tone: 'light', opacity: 0.26 },
      { path: 'M84 46H60V108Z', tone: 'dark', opacity: 0.28 },
    ],
    table: 'M60 30L72 47 60 79 48 47Z',
    feathers: [
      {
        outline: 'M48 53L31 41 18 27 8 7 13 36 25 57 50 75Z',
        edgeWidth: FEATHER_EDGE_WIDTH,
        faces: [
          {
            path: 'M48 53L31 41 18 27 8 7 28 51 50 67Z',
            tone: 'light',
            opacity: 0.64,
          },
          {
            path: 'M8 7L13 36 25 57 50 75V67L28 51Z',
            tone: 'light',
            opacity: 0.3,
          },
        ],
      },
      {
        outline: 'M72 53L89 41 102 27 112 7 107 36 95 57 70 75Z',
        edgeWidth: FEATHER_EDGE_WIDTH,
        faces: [
          {
            path: 'M72 53L89 41 102 27 112 7 92 51 70 67Z',
            tone: 'light',
            opacity: 0.52,
          },
          {
            path: 'M112 7L107 36 95 57 70 75V67L92 51Z',
            tone: 'dark',
            opacity: 0.16,
          },
        ],
      },
      {
        outline: 'M52 73L33 66 17 53 3 33 13 63 29 81 56 93Z',
        edgeWidth: FEATHER_EDGE_WIDTH,
        faces: [
          {
            path: 'M52 73L33 66 17 53 3 33 28 72 56 87Z',
            tone: 'light',
            opacity: 0.64,
          },
          {
            path: 'M3 33L13 63 29 81 56 93V87L28 72Z',
            tone: 'light',
            opacity: 0.3,
          },
        ],
      },
      {
        outline: 'M68 73L87 66 103 53 117 33 107 63 91 81 64 93Z',
        edgeWidth: FEATHER_EDGE_WIDTH,
        faces: [
          {
            path: 'M68 73L87 66 103 53 117 33 92 72 64 87Z',
            tone: 'light',
            opacity: 0.52,
          },
          {
            path: 'M117 33L107 63 91 81 64 93V87L92 72Z',
            tone: 'dark',
            opacity: 0.18,
          },
        ],
      },
    ],
    highlight: { center: [49, 36], radius: [6.5, 3.6], angle: -50 },
    sparkTop: [87, 15],
  },
  EMERALD: {
    outline: 'M42 14H78L94 30V90L78 106H42L26 90V30Z',
    faces: [createLightFace('M42 14H78L94 30 60 60 26 30Z')],
    table: 'M48 34H72L78 40V80L72 86H48L42 80V40Z',
  },
  RUBY: {
    outline: 'M60 10L102 34V86L60 110 18 86V34Z',
    faces: [createLightFace('M60 10L18 34V86L60 60Z')],
    table: 'M60 36L81 48V72L60 84 39 72V48Z',
  },
  VIBRANIUM: {
    outline: 'M60 8L98 40 86 106H34L22 40Z',
    faces: [createLightFace('M60 8L22 40 34 106 60 60Z')],
    table: 'M60 34L78 50 72 86H48L42 50Z',
  },
  DIAMOND: {
    outline: 'M34 22H86L106 46 60 110 14 46Z',
    faces: [createLightFace('M34 22H86L106 46H14Z')],
    table: 'M46 22L38 46H82L74 22Z',
  },
};

const VIEW_BOX_SIZE = 120;
const DEFAULT_EDGE_WIDTH = 8;
const DEFAULT_HIGHLIGHT: GemHighlight = {
  center: [42, 34],
  radius: [9, 5],
  angle: -35,
};
const DEFAULT_SPARK_TOP: GemPoint = [96, 16];
const SPARK_RADIUS = 4.8;
const FIRST_SPARKLING_TIER: LeagueTier = 'PLATINUM';

const createShell = (
  { outline, edgeWidth = DEFAULT_EDGE_WIDTH }: GemPiece,
  { main, dark }: LeagueTierColors,
) =>
  `<path d="${outline}" fill="${dark}" stroke="${dark}" stroke-width="${edgeWidth}" stroke-linejoin="round" transform="translate(0 3)"/><path d="${outline}" fill="${main}" stroke="${main}" stroke-width="${edgeWidth}" stroke-linejoin="round"/>`;

const createFaces = ({ faces }: GemPiece, colors: LeagueTierColors) =>
  faces
    .map(
      ({ path, tone, opacity }) =>
        `<path d="${path}" fill="${colors[tone]}" opacity="${opacity}"/>`,
    )
    .join('');

const createHighlight = ({ center, radius, angle }: GemHighlight) => {
  const [x, y] = center;
  const [radiusX, radiusY] = radius;

  return `<ellipse cx="${x}" cy="${y}" rx="${radiusX}" ry="${radiusY}" fill="#fff" opacity=".75" transform="rotate(${angle} ${x} ${y})"/>`;
};

const createSpark = ([x, y]: GemPoint, dark: string) =>
  `<path d="M${x} ${y}c.6 3.4 1.4 4.2 4.8 4.8-3.4.6-4.2 1.4-4.8 4.8-.6-3.4-1.4-4.2-4.8-4.8 3.4-.6 4.2-1.4 4.8-4.8Z" fill="#fff" stroke="${dark}" stroke-width=".8"/>`;

// 반짝이는 별의 한가운데. 승급 연출은 이 점을 기준으로 별을 돌리며 키운다.
export const getLeagueGemSparkCenter = (tier: LeagueTier): GemPoint => {
  const [x, y] = GEM_SHAPES[tier].sparkTop ?? DEFAULT_SPARK_TOP;

  return [x, y + SPARK_RADIUS];
};

export const createLeagueGemSvg = (
  tier: LeagueTier,
  part: LeagueGemPart = 'icon',
  size: number = VIEW_BOX_SIZE,
) => {
  const colors = LEAGUE_TIER_COLORS[tier];
  const gem = GEM_SHAPES[tier];
  const { outline, table, feathers = [] } = gem;

  const shadow = `<ellipse cx="60" cy="113" rx="30" ry="4" fill="#000" opacity=".1"/>`;
  const shell = createShell(gem, colors);
  const face = createFaces(gem, colors);
  const tableFace = `<path d="${table}" fill="#fff" opacity=".28"/><path d="${table}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>`;
  // 날개 보석은 몸통과 깃의 밝기가 이어지도록 위쪽 밝은 띠를 얹지 않는다.
  const topBand =
    feathers.length > 0
      ? ''
      : `<path d="M0 0H120V38Q60 52 0 40Z" fill="#fff" opacity=".12"/>`;
  const neon =
    tier === 'VIBRANIUM'
      ? `<path d="${outline}" fill="none" stroke="${colors.light}" stroke-width="2.2" stroke-opacity=".9"/>`
      : '';
  const highlight = createHighlight(gem.highlight ?? DEFAULT_HIGHLIGHT);
  const spark =
    getLeagueTierLevel(tier) >= getLeagueTierLevel(FIRST_SPARKLING_TIER)
      ? createSpark(gem.sparkTop ?? DEFAULT_SPARK_TOP, colors.dark)
      : '';

  const createClipped = (content: string, clipId = 'outline') =>
    `<g clip-path="url(#${clipId})">${content}</g>`;
  const wings = feathers
    .map((feather, index) => {
      const clipId = `feather${index}`;

      return `<clipPath id="${clipId}"><path d="${feather.outline}"/></clipPath>${createShell(feather, colors)}${createClipped(createFaces(feather, colors), clipId)}`;
    })
    .join('');
  const whole = `${wings}${shell}${createClipped(`${face}${tableFace}${topBand}`)}${neon}${highlight}${spark}`;

  const partContents: Record<LeagueGemPart, string> = {
    icon: `${shadow}${whole}`,
    whole,
    body: `${wings}${shell}${createClipped(`${face}${topBand}`)}${neon}${highlight}`,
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
