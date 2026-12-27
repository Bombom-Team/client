import styled from '@emotion/styled';
import type { BomiSlot } from '@/apis/bomi/bomi.api';

// 레이어 이미지는 모두 같은 캔버스(900×1230)의 제자리에 그려져 있다. 아래 좌표는 그 1/3 크기 기준이다.
const CANVAS = { width: 300, height: 410 };

interface CropArea {
  x: number;
  y: number;
  side: number;
}

// 액세서리는 캔버스에서 작은 부분만 차지해, 부위가 있는 정사각형 영역을 확대해 보여 준다
const HEAD_AREA: CropArea = { x: 25, y: 25, side: 250 };
const NECK_AREA: CropArea = { x: 75, y: 180, side: 150 };
const FULL_AREA: CropArea = {
  x: (CANVAS.width - CANVAS.height) / 2,
  y: 0,
  side: CANVAS.height,
};

const SLOT_CROP_AREAS: Record<BomiSlot, CropArea> = {
  HAIR: HEAD_AREA,
  FACE: HEAD_AREA,
  HEAD: HEAD_AREA,
  NECK: NECK_AREA,
  TOP: FULL_AREA,
  BOTTOM: FULL_AREA,
  SHOES: FULL_AREA,
  BACK: FULL_AREA,
  BODY: FULL_AREA,
};

interface BomiItemPreviewProps {
  imageUrls: string[];
  slot: BomiSlot;
  size: number;
}

const BomiItemPreview = ({ imageUrls, slot, size }: BomiItemPreviewProps) => {
  const { x, y, side } = SLOT_CROP_AREAS[slot];
  const scale = size / side;

  return (
    <Container size={size}>
      <Stage
        width={CANVAS.width * scale}
        height={CANVAS.height * scale}
        left={-x * scale}
        top={-y * scale}
      >
        {imageUrls.map((imageUrl) => (
          <Layer key={imageUrl} src={imageUrl} alt="" draggable={false} />
        ))}
      </Stage>
    </Container>
  );
};

export default BomiItemPreview;

const Container = styled.div<{ size: number }>`
  overflow: hidden;
  position: relative;
  width: ${({ size }) => size}px;
  height: ${({ size }) => size}px;
  border-radius: ${({ theme }) => theme.borderRadius.md};

  flex-shrink: 0;

  background-color: ${({ theme }) => theme.colors.gray100};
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

const Layer = styled.img`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
`;
