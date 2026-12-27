import { LEAGUE_TIER_COLORS, type LeagueTierColors } from '@/constants/league';
import { getLeagueTierLevel } from '@/utils/leagueTier';
import type { LeagueTier } from '@/apis/league/league.api';

// icon은 바닥 그림자까지 그린 아이콘이고, 나머지는 승급 연출에서 따로 움직이는 부분이다.
export type LeagueGemPart = 'icon' | 'whole' | 'body' | 'table' | 'spark';

// 120×120 좌표
type GemPoint = [number, number];

interface GemToneFace {
  path: string;
  tone: 'light' | 'dark';
  opacity: number;
}

// 단계 색을 옅게 얹는 대신 색을 그대로 칠하는 면
interface GemColorFace {
  path: string;
  color: string;
  // 칠해 둔 면 위에 빛을 겹칠 때만 정한다.
  opacity?: number;
}

type GemFace = GemToneFace | GemColorFace;

// 면이 만나는 모서리에 맺힌 흰 선
interface GemLine {
  path: string;
  width: number;
  opacity: number;
}

type GemShellColors = Pick<LeagueTierColors, 'main' | 'dark'>;

// 밑면과 테두리를 따로 가진 한 덩어리. 보석 몸통도 날개의 깃이나 금테도 같은 방식으로 그린다.
interface GemPiece {
  outline: string;
  // 빛을 받거나 그늘진 면
  faces: GemFace[];
  lines?: GemLine[];
  edgeWidth?: number;
  // 아래로 드러나는 밑면의 두께
  depth?: number;
  // 테두리와 밑면의 색. 몸통에 없으면 단계 색을, 다른 조각에 없으면 몸통의 색을 쓴다.
  shellColors?: GemShellColors;
}

interface GemEllipse {
  center: GemPoint;
  radius: GemPoint;
}

interface GemHighlight extends GemEllipse {
  angle: number;
}

interface GemShape extends GemPiece {
  // 가운데 평평한 면
  table: string;
  // 몸통 뒤에 놓는 조각(날개의 깃, 금테). 맨 뒤에 있는 것부터 적는다.
  backPieces?: GemPiece[];
  // 몸통 위에 얹는 조각(금테의 발톱)
  frontPieces?: GemPiece[];
  // 면마다 색을 정해 명암이 이미 있으므로 가운데 면과 밝은 띠를 덧그리지 않는다. 맺힌 빛은 따로 정한 것만 그린다.
  isColoredByFace?: boolean;
  // 왼쪽 위에 맺힌 빛
  highlight?: GemHighlight;
  // 바닥 그림자
  shadow?: GemEllipse;
  // 반짝이는 별의 위쪽 끝
  sparkTop?: GemPoint;
  sparkRadius?: number;
}

const createLightFace = (path: string): GemFace => ({
  path,
  tone: 'light',
  opacity: 0.55,
});

const createColorFace = (
  path: string,
  color: string,
  opacity?: number,
): GemFace => ({ path, color, opacity });

// 다이아몬드의 면 색. 빛을 받는 왼쪽 위부터 그늘진 오른쪽 아래 순서
const DIAMOND_COLORS = {
  white: '#FFFFFF',
  ice: '#E6FBFF',
  pale: '#BDF3FD',
  light: '#86E4F6',
  sky: '#4FD0EC',
  main: '#27B3E0',
  deep: '#1A8FCB',
  shade: '#176FB0',
  // 면 하나에만 비치는 무지갯빛
  violet: '#CFCBFF',
} as const;

// 오로라의 가운데 별 면. 바깥 별과 어긋나게 돌려 빛이 갈라져 보인다.
const AURORA_CORE_PATH =
  'M70.88 31.74L69.19 48.81L86.26 47.12L73 58L86.26 68.88L69.19 67.19L70.88 84.26L60 71L49.12 84.26L50.81 67.19L33.74 68.88L47 58L33.74 47.12L50.81 48.81L49.12 31.74L60 45Z';

const GOLD_SHELL_COLORS: GemShellColors = { main: '#E9A723', dark: '#7A4A08' };

const FEATHER_EDGE_WIDTH = 4.2;
const DIAMOND_FEATHER_EDGE_WIDTH = 3.6;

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
    backPieces: [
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
    outline: 'M41 12L79 12L95 28L95 88L79 104L41 104L25 88L25 28Z',
    edgeWidth: 7,
    shellColors: { main: '#17AE6C', dark: '#0A6B43' },
    isColoredByFace: true,
    faces: [
      createColorFace('M41 12L79 12L74.02 20.5L45.98 20.5Z', '#E3FEF0'),
      createColorFace('M79 12L95 28L86.5 32.98L74.02 20.5Z', '#7FECB6'),
      createColorFace('M95 28L95 88L86.5 83.02L86.5 32.98Z', '#1AB36F'),
      createColorFace('M95 88L79 104L74.02 95.5L86.5 83.02Z', '#096E43'),
      createColorFace('M79 104L41 104L45.98 95.5L74.02 95.5Z', '#0D8752'),
      createColorFace('M41 104L25 88L33.5 83.02L45.98 95.5Z', '#2BC881'),
      createColorFace('M25 88L25 28L33.5 32.98L33.5 83.02Z', '#96F1C4'),
      createColorFace('M25 28L41 12L45.98 20.5L33.5 32.98Z', '#C9FAE1'),
      createColorFace('M45.98 20.5L74.02 20.5L70 29L50 29Z', '#68E4A9'),
      createColorFace('M74.02 20.5L86.5 32.98L78 37L70 29Z', '#31CC86'),
      createColorFace('M86.5 32.98L86.5 83.02L78 79L78 37Z', '#4FDC9A'),
      createColorFace('M86.5 83.02L74.02 95.5L70 87L78 79Z', '#1BB471'),
      createColorFace('M74.02 95.5L45.98 95.5L50 87L70 87Z', '#31CC86'),
      createColorFace('M45.98 95.5L33.5 83.02L42 79L50 87Z', '#0F9058'),
      createColorFace('M33.5 83.02L33.5 32.98L42 37L42 79Z', '#47D995'),
      createColorFace('M33.5 32.98L45.98 20.5L50 29L42 37Z', '#A2F3CA'),
      createColorFace(
        'M50 29L70 29L78 37L78 79L70 87L50 87L42 79L42 37Z',
        '#1FBF78',
      ),
      createColorFace('M50 29L64.32 29L42 58L42 37Z', '#7FECB6', 0.8),
      createColorFace(
        'M78 38.28L78 53.36L48.82 85.82L42 79L42 77.72Z',
        '#43D893',
        0.7,
      ),
      createColorFace('M78 64.96L78 79L70 87L60 87Z', '#12A062', 0.75),
    ],
    lines: [
      {
        path: 'M45.98 20.5L74.02 20.5L86.5 32.98L86.5 83.02L74.02 95.5L45.98 95.5L33.5 83.02L33.5 32.98Z',
        width: 1.1,
        opacity: 0.5,
      },
      {
        path: 'M50 29L70 29L78 37L78 79L70 87L50 87L42 79L42 37Z',
        width: 1.6,
        opacity: 0.75,
      },
      {
        path: 'M41 12L45.98 20.5L50 29M79 12L74.02 20.5L70 29M95 28L86.5 32.98L78 37M95 88L86.5 83.02L78 79M79 104L74.02 95.5L70 87M41 104L45.98 95.5L50 87M25 88L33.5 83.02L42 79M25 28L33.5 32.98L42 37',
        width: 0.9,
        opacity: 0.42,
      },
    ],
    table: 'M50 29L70 29L78 37L78 79L70 87L50 87L42 79L42 37Z',
    highlight: { center: [37, 27], radius: [7.4, 3.6], angle: -45 },
    shadow: { center: [60, 115], radius: [30, 3.8] },
    sparkTop: [104, 8.4],
    sparkRadius: 6.6,
  },
  RUBY: {
    outline:
      'M60 23.5L89.88 40.75L89.88 75.25L60 92.5L30.12 75.25L30.12 40.75Z',
    edgeWidth: 4,
    shellColors: { main: '#DE2F4E', dark: '#8A0F2E' },
    isColoredByFace: true,
    faces: [
      createColorFace('M60 23.5L89.88 40.75L72.08 37.09Z', '#FF94A6'),
      createColorFace('M60 23.5L72.08 37.09L60 40.75L47.92 37.09Z', '#FFDFE4'),
      createColorFace('M60 40.75L74.94 49.38L72.08 37.09Z', '#F85E77'),
      createColorFace('M89.88 40.75L89.88 75.25L84.15 58Z', '#D32847'),
      createColorFace(
        'M89.88 40.75L84.15 58L74.94 49.38L72.08 37.09Z',
        '#EF425E',
      ),
      createColorFace('M74.94 49.38L74.94 66.63L84.15 58Z', '#EF425E'),
      createColorFace('M89.88 75.25L60 92.5L72.08 78.91Z', '#A41434'),
      createColorFace(
        'M89.88 75.25L72.08 78.91L74.94 66.63L84.15 58Z',
        '#D12545',
      ),
      createColorFace('M74.94 66.63L60 75.25L72.08 78.91Z', '#8B0F2D'),
      createColorFace('M60 92.5L30.12 75.25L47.93 78.91Z', '#E33553'),
      createColorFace('M60 92.5L47.93 78.91L60 75.25L72.08 78.91Z', '#AD1737'),
      createColorFace('M60 75.25L45.06 66.63L47.93 78.91Z', '#F5546E'),
      createColorFace('M30.12 75.25L30.12 40.75L35.85 58Z', '#FFACBA'),
      createColorFace(
        'M30.12 75.25L35.85 58L45.06 66.63L47.93 78.91Z',
        '#FE8C9F',
      ),
      createColorFace('M45.06 66.63L45.06 49.38L35.85 58Z', '#FC7288'),
      createColorFace('M30.12 40.75L60 23.5L47.92 37.09Z', '#FFDCE2'),
      createColorFace(
        'M30.12 40.75L47.92 37.09L45.06 49.38L35.85 58Z',
        '#FFBCC8',
      ),
      createColorFace('M45.06 49.38L60 40.75L47.92 37.09Z', '#FFE7EB'),
      createColorFace('M60 58L60 40.75L74.94 49.38Z', '#F5546E'),
      createColorFace('M60 58L74.94 49.38L74.94 66.63Z', '#FF93A5'),
      createColorFace('M60 58L74.94 66.63L60 75.25Z', '#FFE7EB'),
      createColorFace('M60 58L60 75.25L45.06 66.63Z', '#FD7E93'),
      createColorFace('M60 58L45.06 66.63L45.06 49.38Z', '#EF425E'),
      createColorFace('M60 58L45.06 49.38L60 40.75Z', '#AA1636'),
    ],
    lines: [
      {
        path: 'M60 40.75L74.94 49.38L74.94 66.63L60 75.25L45.06 66.63L45.06 49.38Z',
        width: 1.6,
        opacity: 0.72,
      },
      {
        path: 'M60 40.75L72.08 37.09L74.94 49.38M74.94 49.38L84.15 58L74.94 66.63M74.94 66.63L72.08 78.91L60 75.25M60 75.25L47.93 78.91L45.06 66.63M45.06 66.63L35.85 58L45.06 49.38M45.06 49.38L47.92 37.09L60 40.75',
        width: 0.8,
        opacity: 0.4,
      },
      {
        path: 'M60 23.5L72.08 37.09L89.88 40.75M89.88 40.75L84.15 58L89.88 75.25M89.88 75.25L72.08 78.91L60 92.5M60 92.5L47.93 78.91L30.12 75.25M30.12 75.25L35.85 58L30.12 40.75M30.12 40.75L47.92 37.09L60 23.5',
        width: 0.8,
        opacity: 0.35,
      },
    ],
    table:
      'M60 40.75L74.94 49.38L74.94 66.63L60 75.25L45.06 66.63L45.06 49.38Z',
    backPieces: [
      {
        outline: 'M60 8L103.3 33L103.3 83L60 108L16.7 83L16.7 33Z',
        edgeWidth: 6,
        shellColors: GOLD_SHELL_COLORS,
        faces: [
          createColorFace('M60 8L103.3 33L98.54 35.75L60 13.5Z', '#FCD469'),
          createColorFace('M60 13.5L98.54 35.75L93.77 38.5L60 19Z', '#D28D18'),
          createColorFace(
            'M103.3 33L103.3 83L98.54 80.25L98.54 35.75Z',
            '#CA8314',
          ),
          createColorFace(
            'M98.54 35.75L98.54 80.25L93.77 77.5L93.77 38.5Z',
            '#FCD46A',
          ),
          createColorFace('M103.3 83L60 108L60 102.5L98.54 80.25Z', '#A0630C'),
          createColorFace('M98.54 80.25L60 102.5L60 97L93.77 77.5Z', '#FFE89D'),
          createColorFace('M60 108L16.7 83L21.46 80.25L60 102.5Z', '#D18B17'),
          createColorFace('M60 102.5L21.46 80.25L26.23 77.5L60 97Z', '#FBCF5E'),
          createColorFace(
            'M16.7 83L16.7 33L21.46 35.75L21.46 80.25Z',
            '#FFE28A',
          ),
          createColorFace(
            'M21.46 80.25L21.46 35.75L26.23 38.5L26.23 77.5Z',
            '#C17B11',
          ),
          createColorFace('M16.7 33L60 8L60 13.5L21.46 35.75Z', '#FFF2C1'),
          createColorFace('M21.46 35.75L60 13.5L60 19L26.23 38.5Z', '#9C600B'),
        ],
      },
    ],
    frontPieces: [
      {
        outline: 'M60 2L64.8 9L60 17.05L55.2 9Z',
        edgeWidth: 2.8,
        depth: 1.8,
        shellColors: GOLD_SHELL_COLORS,
        faces: [
          createColorFace('M60 2L55.2 9L60 17.05Z', '#FFECAD'),
          createColorFace('M60 2L64.8 9L60 17.05Z', '#F1B736'),
        ],
        lines: [{ path: 'M60 2L60 17.05', width: 0.8, opacity: 0.7 }],
      },
      {
        outline: 'M108.5 30L104.84 37.66L95.46 37.52L100.04 29.34Z',
        edgeWidth: 2.8,
        depth: 1.8,
        shellColors: GOLD_SHELL_COLORS,
        faces: [
          createColorFace('M108.5 30L100.04 29.34L95.46 37.52Z', '#FEDD7E'),
          createColorFace('M108.5 30L104.84 37.66L95.46 37.52Z', '#E3A020'),
        ],
        lines: [{ path: 'M108.5 30L95.46 37.52', width: 0.8, opacity: 0.7 }],
      },
      {
        outline: 'M108.5 86L100.04 86.66L95.46 78.47L104.84 78.34Z',
        edgeWidth: 2.8,
        depth: 1.8,
        shellColors: GOLD_SHELL_COLORS,
        faces: [
          createColorFace('M108.5 86L104.84 78.34L95.46 78.47Z', '#FACC56'),
          createColorFace('M108.5 86L100.04 86.66L95.46 78.47Z', '#CE8816'),
        ],
        lines: [{ path: 'M108.5 86L95.46 78.47', width: 0.8, opacity: 0.7 }],
      },
      {
        outline: 'M60 114L55.2 107L60 98.95L64.8 107Z',
        edgeWidth: 2.8,
        depth: 1.8,
        shellColors: GOLD_SHELL_COLORS,
        faces: [
          createColorFace('M60 114L64.8 107L60 98.95Z', '#FBCE5B'),
          createColorFace('M60 114L55.2 107L60 98.95Z', '#D08B17'),
        ],
        lines: [{ path: 'M60 114L60 98.95', width: 0.8, opacity: 0.7 }],
      },
      {
        outline: 'M11.5 86L15.16 78.34L24.54 78.47L19.96 86.66Z',
        edgeWidth: 2.8,
        depth: 1.8,
        shellColors: GOLD_SHELL_COLORS,
        faces: [
          createColorFace('M11.5 86L19.96 86.66L24.54 78.47Z', '#FFE189'),
          createColorFace('M11.5 86L15.16 78.34L24.54 78.47Z', '#E8A623'),
        ],
        lines: [{ path: 'M11.5 86L24.54 78.47', width: 0.8, opacity: 0.7 }],
      },
      {
        outline: 'M11.5 30L19.96 29.34L24.54 37.52L15.16 37.66Z',
        edgeWidth: 2.8,
        depth: 1.8,
        shellColors: GOLD_SHELL_COLORS,
        faces: [
          createColorFace('M11.5 30L15.16 37.66L24.54 37.52Z', '#FFEEB2'),
          createColorFace('M11.5 30L19.96 29.34L24.54 37.52Z', '#F2B939'),
        ],
        lines: [{ path: 'M11.5 30L24.54 37.52', width: 0.8, opacity: 0.7 }],
      },
    ],
    highlight: { center: [45, 42], radius: [5, 2.6], angle: -50 },
    shadow: { center: [60, 116], radius: [30, 3.8] },
    sparkTop: [109, 6],
    sparkRadius: 6,
  },
  VIBRANIUM: {
    outline:
      'M60 5L71.1 31.21L89.7 28.3L86.79 46.9L113 58L86.79 69.1L89.7 87.7L71.1 84.79L60 111L48.9 84.79L30.3 87.7L33.21 69.1L7 58L33.21 46.9L30.3 28.3L48.9 31.21Z',
    edgeWidth: 7,
    shellColors: { main: '#5A50E2', dark: '#231B78' },
    isColoredByFace: true,
    faces: [
      createColorFace('M60 5L48.9 31.21L60 58Z', '#B5E4FE'),
      createColorFace('M60 5L71.1 31.21L60 58Z', '#38B3F9'),
      createColorFace('M89.7 28.3L71.1 31.21L60 58Z', '#B1C5FD'),
      createColorFace('M89.7 28.3L86.79 46.9L60 58Z', '#567AF1'),
      createColorFace('M113 58L86.79 46.9L60 58Z', '#BBA2FC'),
      createColorFace('M113 58L86.79 69.1L60 58Z', '#7A57E8'),
      createColorFace('M89.7 87.7L86.79 69.1L60 58Z', '#D696F4'),
      createColorFace('M89.7 87.7L71.1 84.79L60 58Z', '#9D51DA'),
      createColorFace('M60 111L71.1 84.79L60 58Z', '#F9A4D9'),
      createColorFace('M60 111L48.9 84.79L60 58Z', '#CA5FB9'),
      createColorFace('M30.3 87.7L48.9 84.79L60 58Z', '#CDB5FB'),
      createColorFace('M30.3 87.7L33.21 69.1L60 58Z', '#9067EB'),
      createColorFace('M7 58L33.21 69.1L60 58Z', '#B1F4E2'),
      createColorFace('M7 58L33.21 46.9L60 58Z', '#3EDAB6'),
      createColorFace('M30.3 28.3L33.21 46.9L60 58Z', '#B8EFF4'),
      createColorFace('M30.3 28.3L48.9 31.21L60 58Z', '#2FD0DE'),
      // 가운데에서 퍼지는 빛
      createColorFace(AURORA_CORE_PATH, '#FFFFFF', 0.3),
      createColorFace(
        'M60 45L69.19 48.81L73 58L69.19 67.19L60 71L50.81 67.19L47 58L50.81 48.81Z',
        '#FFFFFF',
        0.72,
      ),
      createColorFace(
        'M47 58L50.81 48.81L60 45L69.19 48.81L60 58Z',
        '#FFFFFF',
        0.7,
      ),
    ],
    lines: [
      {
        path: 'M60 5V45M89.7 28.3L69.19 48.81M113 58H73M89.7 87.7L69.19 67.19M60 111V71M30.3 87.7L50.81 67.19M7 58H47M30.3 28.3L50.81 48.81',
        width: 0.9,
        opacity: 0.6,
      },
      { path: AURORA_CORE_PATH, width: 1, opacity: 0.75 },
    ],
    table: AURORA_CORE_PATH,
    shadow: { center: [60, 115], radius: [24, 3.8] },
    sparkTop: [101, 9.6],
    sparkRadius: 6.4,
  },
  DIAMOND: {
    outline: 'M41 36L79 36L93 56L60 111L27 56Z',
    edgeWidth: 6,
    shellColors: { main: '#2DB7DE', dark: '#125E97' },
    isColoredByFace: true,
    faces: [
      createColorFace('M41 36L45.5 56L27 56Z', DIAMOND_COLORS.pale),
      createColorFace('M41 36L60 36L45.5 56Z', DIAMOND_COLORS.white),
      createColorFace('M60 36L74.5 56L45.5 56Z', DIAMOND_COLORS.light),
      createColorFace('M60 36L79 36L74.5 56Z', DIAMOND_COLORS.ice),
      createColorFace('M79 36L93 56L74.5 56Z', DIAMOND_COLORS.sky),
      createColorFace('M27 56L45.5 56L60 111Z', DIAMOND_COLORS.light),
      createColorFace('M45.5 56L60 56L60 111Z', DIAMOND_COLORS.ice),
      createColorFace('M60 56L74.5 56L60 111Z', DIAMOND_COLORS.main),
      createColorFace('M74.5 56L93 56L60 111Z', DIAMOND_COLORS.deep),
      createColorFace('M27 56L45.5 56L36.9 72.5Z', DIAMOND_COLORS.ice),
      createColorFace('M45.5 56L60 72.5L60 56Z', DIAMOND_COLORS.violet),
      createColorFace('M45.5 56L60 72.5L50.7 75.8Z', DIAMOND_COLORS.white),
      createColorFace('M60 56L60 72.5L74.5 56Z', DIAMOND_COLORS.sky),
      createColorFace('M60 72.5L74.5 56L69.3 75.8Z', DIAMOND_COLORS.light),
      createColorFace('M74.5 56L93 56L83.1 72.5Z', DIAMOND_COLORS.main),
      createColorFace('M83.1 72.5L60 111L74.5 56Z', DIAMOND_COLORS.shade),
      createColorFace('M60 72.5L69.3 75.8L60 111Z', DIAMOND_COLORS.main),
      createColorFace('M69.3 75.8L60 111L74.5 56Z', DIAMOND_COLORS.deep),
      createColorFace('M50.7 75.8L60 72.5L60 111Z', DIAMOND_COLORS.pale),
      createColorFace('M60 36L51 48.4L69 48.4Z', DIAMOND_COLORS.pale),
    ],
    lines: [
      { path: 'M27 56L93 56', width: 1.5, opacity: 0.95 },
      { path: 'M41 36L45.5 56L60 36L74.5 56L79 36', width: 1.1, opacity: 0.8 },
      { path: 'M45.5 56L60 111L74.5 56', width: 0.9, opacity: 0.55 },
    ],
    table: 'M41 36L79 36L74.5 56L45.5 56Z',
    backPieces: [
      {
        outline: 'M10 69L35.6 78.7L56 96.1L52 101.9L28.4 89.3Z',
        edgeWidth: DIAMOND_FEATHER_EDGE_WIDTH,
        faces: [
          createColorFace(
            'M10 69L28.4 89.3L52 101.9L54 99Z',
            DIAMOND_COLORS.pale,
          ),
          createColorFace(
            'M10 69L35.6 78.7L56 96.1L54 99Z',
            DIAMOND_COLORS.main,
          ),
        ],
        lines: [{ path: 'M10 69L54 99', width: 0.8, opacity: 0.6 }],
      },
      {
        outline: 'M110 69L91.6 89.3L68 101.9L64 96.1L84.4 78.7Z',
        edgeWidth: DIAMOND_FEATHER_EDGE_WIDTH,
        faces: [
          createColorFace(
            'M110 69L84.4 78.7L64 96.1L66 99Z',
            DIAMOND_COLORS.sky,
          ),
          createColorFace(
            'M110 69L91.6 89.3L68 101.9L66 99Z',
            DIAMOND_COLORS.shade,
          ),
        ],
        lines: [{ path: 'M110 69L66 99', width: 0.8, opacity: 0.6 }],
      },
      {
        outline: 'M2 37L31.6 56L53.1 83L46.9 89L20.4 67Z',
        edgeWidth: DIAMOND_FEATHER_EDGE_WIDTH,
        faces: [
          createColorFace('M2 37L20.4 67L46.9 89L50 86Z', DIAMOND_COLORS.ice),
          createColorFace('M2 37L31.6 56L53.1 83L50 86Z', DIAMOND_COLORS.sky),
        ],
        lines: [{ path: 'M2 37L50 86', width: 0.8, opacity: 0.6 }],
      },
      {
        outline: 'M118 37L99.6 67L73.1 89L66.9 83L88.4 56Z',
        edgeWidth: DIAMOND_FEATHER_EDGE_WIDTH,
        faces: [
          createColorFace(
            'M118 37L88.4 56L66.9 83L70 86Z',
            DIAMOND_COLORS.light,
          ),
          createColorFace(
            'M118 37L99.6 67L73.1 89L70 86Z',
            DIAMOND_COLORS.deep,
          ),
        ],
        lines: [{ path: 'M118 37L70 86', width: 0.8, opacity: 0.6 }],
      },
      {
        outline: 'M11 7L37.4 35.2L53.1 69.6L44.9 74.4L22.6 43.8Z',
        edgeWidth: DIAMOND_FEATHER_EDGE_WIDTH,
        faces: [
          createColorFace(
            'M11 7L22.6 43.8L44.9 74.4L49 72Z',
            DIAMOND_COLORS.white,
          ),
          createColorFace(
            'M11 7L37.4 35.2L53.1 69.6L49 72Z',
            DIAMOND_COLORS.light,
          ),
        ],
        lines: [{ path: 'M11 7L49 72', width: 0.8, opacity: 0.6 }],
      },
      {
        outline: 'M109 7L97.4 43.8L75.1 74.4L66.9 69.6L82.6 35.2Z',
        edgeWidth: DIAMOND_FEATHER_EDGE_WIDTH,
        faces: [
          createColorFace(
            'M109 7L82.6 35.2L66.9 69.6L71 72Z',
            DIAMOND_COLORS.pale,
          ),
          createColorFace(
            'M109 7L97.4 43.8L75.1 74.4L71 72Z',
            DIAMOND_COLORS.main,
          ),
        ],
        lines: [{ path: 'M109 7L71 72', width: 0.8, opacity: 0.6 }],
      },
    ],
    shadow: { center: [60, 115], radius: [22, 3.6] },
    sparkTop: [60, 6.5],
    sparkRadius: 9.5,
  },
};

const VIEW_BOX_SIZE = 120;
const DEFAULT_EDGE_WIDTH = 8;
const DEFAULT_DEPTH = 3;
const DEFAULT_HIGHLIGHT: GemHighlight = {
  center: [42, 34],
  radius: [9, 5],
  angle: -35,
};
const DEFAULT_SHADOW: GemEllipse = { center: [60, 113], radius: [30, 4] };
const DEFAULT_SPARK_TOP: GemPoint = [96, 16];
const DEFAULT_SPARK_RADIUS = 4.8;
const FIRST_SPARKLING_TIER: LeagueTier = 'PLATINUM';

const createShell = (
  { outline, edgeWidth = DEFAULT_EDGE_WIDTH, depth = DEFAULT_DEPTH }: GemPiece,
  { main, dark }: GemShellColors,
) =>
  `<path d="${outline}" fill="${dark}" stroke="${dark}" stroke-width="${edgeWidth}" stroke-linejoin="round" transform="translate(0 ${depth})"/><path d="${outline}" fill="${main}" stroke="${main}" stroke-width="${edgeWidth}" stroke-linejoin="round"/>`;

// 색을 칠한 면은 맞닿은 면 사이로 바탕이 비치지 않도록 같은 색 테두리를 얇게 두른다.
const createFace = (face: GemFace, colors: LeagueTierColors) =>
  'color' in face
    ? `<path d="${face.path}" fill="${face.color}" stroke="${face.color}" stroke-width=".5" stroke-linejoin="round"${face.opacity === undefined ? '' : ` opacity="${face.opacity}"`}/>`
    : `<path d="${face.path}" fill="${colors[face.tone]}" opacity="${face.opacity}"/>`;

const createLine = ({ path, width, opacity }: GemLine) =>
  `<path d="${path}" fill="none" stroke="#fff" stroke-width="${width}" stroke-opacity="${opacity}" stroke-linecap="round" stroke-linejoin="round"/>`;

const createFaces = (
  { faces, lines = [] }: GemPiece,
  colors: LeagueTierColors,
) =>
  [
    ...faces.map((face) => createFace(face, colors)),
    ...lines.map(createLine),
  ].join('');

const createShadow = ({ center, radius }: GemEllipse) =>
  `<ellipse cx="${center[0]}" cy="${center[1]}" rx="${radius[0]}" ry="${radius[1]}" fill="#000" opacity=".1"/>`;

const createHighlight = ({ center, radius, angle }: GemHighlight) => {
  const [x, y] = center;
  const [radiusX, radiusY] = radius;

  return `<ellipse cx="${x}" cy="${y}" rx="${radiusX}" ry="${radiusY}" fill="#fff" opacity=".75" transform="rotate(${angle} ${x} ${y})"/>`;
};

const createSpark = ([x, y]: GemPoint, radius: number, dark: string) => {
  // 반지름의 1/8, 7/24, 17/24, 7/8 자리에서 휘는 네 갈래 별
  const [near, bend, far, turn] = [1 / 8, 7 / 24, 17 / 24, 7 / 8].map((ratio) =>
    Number((radius * ratio).toFixed(2)),
  );

  return `<path d="M${x} ${y}c${near} ${far} ${bend} ${turn} ${radius} ${radius}-${far} ${near}-${turn} ${bend}-${radius} ${radius}-${near}-${far}-${bend}-${turn}-${radius}-${radius} ${far}-${near} ${turn}-${bend} ${radius}-${radius}Z" fill="#fff" stroke="${dark}" stroke-width=".8"/>`;
};

// 반짝이는 별의 한가운데. 승급 연출은 이 점을 기준으로 별을 돌리며 키운다.
export const getLeagueGemSparkCenter = (tier: LeagueTier): GemPoint => {
  const { sparkTop = DEFAULT_SPARK_TOP, sparkRadius = DEFAULT_SPARK_RADIUS } =
    GEM_SHAPES[tier];
  const [x, y] = sparkTop;

  return [x, y + sparkRadius];
};

// 아이콘에 흰 가운데 면을 얹는 보석인지. 아니면 승급 연출에서도 켠 뒤에 거둬야 아이콘과 같아진다.
export const hasLeagueGemTable = (tier: LeagueTier) =>
  !GEM_SHAPES[tier].isColoredByFace;

export const createLeagueGemSvg = (
  tier: LeagueTier,
  part: LeagueGemPart = 'icon',
  size: number = VIEW_BOX_SIZE,
) => {
  const colors = LEAGUE_TIER_COLORS[tier];
  const gem = GEM_SHAPES[tier];
  const {
    outline,
    table,
    backPieces = [],
    frontPieces = [],
    shellColors = colors,
    isColoredByFace = false,
  } = gem;

  const shadow = createShadow(gem.shadow ?? DEFAULT_SHADOW);
  const shell = createShell(gem, shellColors);
  const face = createFaces(gem, colors);
  const tableFace = `<path d="${table}" fill="#fff" opacity=".28"/><path d="${table}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>`;
  // 날개 보석은 몸통과 깃의 밝기가 이어지도록 위쪽 밝은 띠를 얹지 않는다.
  const topBand =
    isColoredByFace || backPieces.length > 0
      ? ''
      : `<path d="M0 0H120V38Q60 52 0 40Z" fill="#fff" opacity=".12"/>`;
  const highlightShape =
    gem.highlight ?? (isColoredByFace ? null : DEFAULT_HIGHLIGHT);
  const highlight = highlightShape ? createHighlight(highlightShape) : '';
  const spark =
    getLeagueTierLevel(tier) >= getLeagueTierLevel(FIRST_SPARKLING_TIER)
      ? createSpark(
          gem.sparkTop ?? DEFAULT_SPARK_TOP,
          gem.sparkRadius ?? DEFAULT_SPARK_RADIUS,
          shellColors.dark,
        )
      : '';

  const createClipped = (content: string, clipId = 'outline') =>
    `<g clip-path="url(#${clipId})">${content}</g>`;
  const createPieces = (pieces: GemPiece[], clipIdPrefix: string) =>
    pieces
      .map((piece, index) => {
        const clipId = `${clipIdPrefix}${index}`;

        return `<clipPath id="${clipId}"><path d="${piece.outline}"/></clipPath>${createShell(piece, piece.shellColors ?? shellColors)}${createClipped(createFaces(piece, colors), clipId)}`;
      })
      .join('');
  const back = createPieces(backPieces, 'back');
  const front = createPieces(frontPieces, 'front');
  const whole = `${back}${shell}${createClipped(`${face}${isColoredByFace ? '' : tableFace}${topBand}`)}${highlight}${front}${spark}`;

  const partContents: Record<LeagueGemPart, string> = {
    icon: `${shadow}${whole}`,
    whole,
    body: `${back}${shell}${createClipped(`${face}${topBand}`)}${highlight}${front}`,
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
