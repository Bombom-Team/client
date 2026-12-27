import { keyframes } from '@emotion/react';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { queries } from '@/apis/queries';
import type { BomiItem, BomiLook, BomiPose } from '@/apis/bomi/bomi.api';

// 모든 레이어 이미지는 같은 캔버스(900×1230, 발끝이 맨 아래)에 위치를 맞춰 그렸다. 아래 좌표는 그 1/3 크기 기준이다.
const CANVAS_WIDTH = 300;
const CANVAS_HEIGHT = 410;

interface CropArea {
  x: number;
  y: number;
  side: number;
}

// face 변형에서 원으로 잘라 보여줄 머리 영역
const FACE_CROP: CropArea = { x: 25, y: 25, side: 250 };

// part 변형은 그 부위 아이템만(몸·다른 옷 없이) 그려 정사각형으로 자른다. 기본 아이템 레이어의 그려진 범위에 여유를 두었다.
// 머리 쪽 부위(헤어·표정·머리 액세서리)는 face 변형을 쓴다.
export type BomiPartSlot = 'TOP' | 'BOTTOM' | 'SHOES' | 'NECK' | 'BACK';

const PART_CROPS: Record<BomiPartSlot, CropArea> = {
  TOP: { x: 46, y: 180, side: 208 },
  BOTTOM: { x: 84, y: 279, side: 132 },
  SHOES: { x: 88, y: 327, side: 124 },
  NECK: { x: 106, y: 215, side: 88 },
  BACK: { x: 40, y: 201, side: 220 },
};

interface BomiLayer {
  imageUrl: string;
  zIndex: number;
  isBlink: boolean;
}

// 서버 배포 전에는 예전에 BOMBOM으로 저장한 회원의 값이 내려올 수 있어, 포즈 값과 상관없이 서 있기로 그린다
const DRAWN_POSE: BomiPose = 'STANDING';

const getLayers = (
  { items }: BomiLook,
  catalogItems: BomiItem[],
  isBlinking: boolean,
  // 정하면 그 부위 아이템만 그리고 포즈 소품도 빼, 아이템만 따로 보여준다
  onlySlot?: BomiPartSlot,
): { layers: BomiLayer[]; wornItems: BomiItem[] } => {
  const itemIds = Object.values(items).filter(
    (id): id is number => id !== null,
  );
  // 카탈로그에 없는 id는 그리지 않는다(운영 중 아이템이 내려간 경우 등)
  const wornItems = itemIds
    .map((id) => catalogItems.find((item) => item.id === id))
    .filter((item): item is BomiItem => item !== undefined)
    .filter((item) => !onlySlot || item.slot === onlySlot);
  // 헤어·옷 이미지에는 얼굴과 손이 없어 맨몸을 항상 밑에 깐다. 카탈로그에 맨몸이 없으면 착용 아이템만 그린다.
  // 한 부위만 보여줄 때는 맨몸도 깔지 않는다.
  const bodyItems = onlySlot
    ? []
    : catalogItems.filter(({ slot }) => slot === 'BODY');
  const bodyItem = bodyItems.find(({ isDefault }) => isDefault) ?? bodyItems[0];
  // 상의처럼 한 포즈에 레이어가 여러 장(몸통·소매)인 아이템이 있어 포즈가 맞는 이미지를 모두 쓴다
  // 깜빡임 레이어(BLINK)는 깜빡이는 곳에서만 넣는다
  const itemLayers = [...(bodyItem ? [bodyItem] : []), ...wornItems]
    .flatMap(({ images }) =>
      images.filter((image) => image.pose === DRAWN_POSE),
    )
    .filter(({ role }) => isBlinking || role === 'BASE')
    .map(({ imageUrl, zIndex, role }) => ({
      imageUrl,
      zIndex,
      isBlink: role === 'BLINK',
    }));

  return {
    layers: itemLayers.sort((a, b) => a.zIndex - b.zIndex),
    wornItems,
  };
};

type BomiAvatarVariant = 'full' | 'face' | 'part';

const getCropArea = (variant: BomiAvatarVariant, partSlot: BomiPartSlot) => {
  if (variant === 'face') return FACE_CROP;
  if (variant === 'part') return PART_CROPS[partSlot];
  return null;
};

interface BomiAvatarProps extends BomiLook {
  // full은 전신 높이, face는 원의 지름, part는 정사각형 한 변(px)
  size: number;
  variant?: BomiAvatarVariant;
  // part 변형에서 보여줄 부위. 이 부위 아이템만 그린다.
  partSlot?: BomiPartSlot;
  // 눈을 깜빡인다. 마이페이지와 꾸미기 미리보기처럼 내 봄이를 크게 보여주는 곳만 켠다.
  isBlinking?: boolean;
}

const BomiAvatar = ({
  pose,
  items,
  size,
  variant = 'full',
  partSlot = 'TOP',
  isBlinking = false,
}: BomiAvatarProps) => {
  const { t } = useTranslation();
  // 같은 쿼리를 공유해 여러 봄이를 그려도 카탈로그는 한 번만 받는다
  const { data: catalogItems = [] } = useQuery(queries.bomiItems());

  const { layers, wornItems } = getLayers(
    { pose, items },
    catalogItems,
    isBlinking,
    variant === 'part' ? partSlot : undefined,
  );
  const label = t('bomi.avatarLabel', {
    look: [
      t(`bomi.pose.${DRAWN_POSE}`),
      ...wornItems.map(({ name }) => name),
    ].join(', '),
  });

  const isFace = variant === 'face';
  const crop = getCropArea(variant, partSlot);
  const scale = crop ? size / crop.side : size / CANVAS_HEIGHT;
  const stageWidth = CANVAS_WIDTH * scale;

  return (
    <Container
      role="img"
      aria-label={label}
      width={crop ? size : stageWidth}
      height={size}
      isFace={isFace}
    >
      <Stage
        width={stageWidth}
        height={CANVAS_HEIGHT * scale}
        left={crop ? -crop.x * scale : 0}
        top={crop ? -crop.y * scale : 0}
      >
        {layers.map(({ imageUrl, zIndex, isBlink }) => (
          <Layer
            key={`${zIndex}-${imageUrl}`}
            src={imageUrl}
            alt=""
            draggable={false}
            isBlink={isBlink}
          />
        ))}
      </Stage>
    </Container>
  );
};

export default BomiAvatar;

const Container = styled.div<{
  width: number;
  height: number;
  isFace: boolean;
}>`
  overflow: hidden;
  position: relative;
  width: ${({ width }) => width}px;
  height: ${({ height }) => height}px;
  border-radius: ${({ isFace }) => (isFace ? '50%' : '0')};

  flex-shrink: 0;

  background-color: ${({ isFace, theme }) =>
    isFace ? theme.colors.primaryInfo : 'transparent'};
`;

const Stage = styled.div<{
  width: number;
  height: number;
  left: number;
  top: number;
}>`
  position: absolute;
  top: ${({ top }) => top}px;
  left: ${({ left }) => left}px;
  width: ${({ width }) => width}px;
  height: ${({ height }) => height}px;
`;

// 레이어는 zIndex 순서로 정렬해 DOM에 넣으므로 뒤에 오는 이미지가 위에 그려진다
// 깜빡임 레이어는 4.6초마다 약 0.16초만 보인다. 움직임 줄이기 설정이면 보이지 않는다.
const blink = keyframes`
  0%,
  92.9%,
  96.6%,
  100% {
    opacity: 0;
  }

  93%,
  96.5% {
    opacity: 1;
  }
`;

const Layer = styled.img<{ isBlink: boolean }>`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;

  animation: ${({ isBlink }) => (isBlink ? blink : 'none')} 4.6s infinite;

  opacity: ${({ isBlink }) => (isBlink ? 0 : 1)};

  user-select: none;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;
