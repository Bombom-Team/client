import { keyframes } from '@emotion/react';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { queries } from '@/apis/queries';
import type { BomiItem, BomiLook, BomiPose } from '@/apis/bomi/bomi.api';
import phoneBombom from '#/assets/avif/bomi-phone-bombom.avif';

// 모든 레이어 이미지는 같은 캔버스(900×1230, 발끝이 맨 아래)에 위치를 맞춰 그렸다. 아래 좌표는 그 1/3 크기 기준이다.
const CANVAS_WIDTH = 300;
const CANVAS_HEIGHT = 410;

// face 변형에서 원으로 잘라 보여줄 머리 영역
const FACE_CROP = { centerX: 150, centerY: 150, radius: 125 };

interface BomiLayer {
  imageUrl: string;
  zIndex: number;
  isBlink: boolean;
}

// 포즈에 딸린 소품은 아이템이 아니라 클라이언트가 직접 얹는다.
// 핸드폰은 상의 몸통(30)과 소매(40) 사이에 들어가야 손에 들린 모습이 된다.
const POSE_PROP_LAYERS: Record<BomiPose, BomiLayer[]> = {
  STANDING: [],
  BOMBOM: [{ imageUrl: phoneBombom, zIndex: 35, isBlink: false }],
};

const getLayers = (
  { pose, items }: BomiLook,
  catalogItems: BomiItem[],
  isBlinking: boolean,
): { layers: BomiLayer[]; wornItems: BomiItem[] } => {
  const itemIds = Object.values(items).filter(
    (id): id is number => id !== null,
  );
  // 카탈로그에 없는 id는 그리지 않는다(운영 중 아이템이 내려간 경우 등)
  const wornItems = itemIds
    .map((id) => catalogItems.find((item) => item.id === id))
    .filter((item): item is BomiItem => item !== undefined);
  // 상의처럼 한 포즈에 레이어가 여러 장(몸통·소매)인 아이템이 있어 포즈가 맞는 이미지를 모두 쓴다
  // 깜빡임 레이어(BLINK)는 깜빡이는 곳에서만 넣는다
  const itemLayers = wornItems
    .flatMap(({ images }) => images.filter((image) => image.pose === pose))
    .filter(({ role }) => isBlinking || role === 'BASE')
    .map(({ imageUrl, zIndex, role }) => ({
      imageUrl,
      zIndex,
      isBlink: role === 'BLINK',
    }));

  return {
    layers: [...itemLayers, ...(POSE_PROP_LAYERS[pose] ?? [])].sort(
      (a, b) => a.zIndex - b.zIndex,
    ),
    wornItems,
  };
};

type BomiAvatarVariant = 'full' | 'face';

interface BomiAvatarProps extends BomiLook {
  // full은 전신 높이, face는 원의 지름(px)
  size: number;
  variant?: BomiAvatarVariant;
  // 눈을 깜빡인다. 마이페이지와 꾸미기 미리보기처럼 내 봄이를 크게 보여주는 곳만 켠다.
  isBlinking?: boolean;
}

const BomiAvatar = ({
  pose,
  items,
  size,
  variant = 'full',
  isBlinking = false,
}: BomiAvatarProps) => {
  const { t } = useTranslation();
  // 같은 쿼리를 공유해 여러 봄이를 그려도 카탈로그는 한 번만 받는다
  const { data: catalogItems = [] } = useQuery(queries.bomiItems());

  const { layers, wornItems } = getLayers(
    { pose, items },
    catalogItems,
    isBlinking,
  );
  const label = t('bomi.avatarLabel', {
    look: [t(`bomi.pose.${pose}`), ...wornItems.map(({ name }) => name)].join(
      ', ',
    ),
  });

  const isFace = variant === 'face';
  const stageWidth = isFace
    ? (size * CANVAS_WIDTH) / (FACE_CROP.radius * 2)
    : (size * CANVAS_WIDTH) / CANVAS_HEIGHT;
  const scale = stageWidth / CANVAS_WIDTH;

  return (
    <Container
      role="img"
      aria-label={label}
      width={isFace ? size : stageWidth}
      height={size}
      isFace={isFace}
    >
      <Stage
        width={stageWidth}
        height={CANVAS_HEIGHT * scale}
        left={isFace ? -(FACE_CROP.centerX - FACE_CROP.radius) * scale : 0}
        top={isFace ? -(FACE_CROP.centerY - FACE_CROP.radius) * scale : 0}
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
