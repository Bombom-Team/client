import styled from '@emotion/styled';
import { useState } from 'react';
import { BOMI_SLOT_LABELS } from '../constants/bomi';
import { BOMI_IMAGE_SIZE, BOMI_PROFILE_CIRCLE } from '../constants/bomiLayers';
import { isBomiRequiredSlot } from '../utils/bomiLayers';
import type { BomiCreatableSlot } from '../constants/bomiLayers';
import type { BomiItem, BomiItemImage } from '@/apis/bomi/bomi.api';

const SCALE = 0.4;
const CIRCLE_DIAMETER = BOMI_PROFILE_CIRCLE.radius * 2 * SCALE;
const CIRCLE_LEFT =
  (BOMI_PROFILE_CIRCLE.centerX - BOMI_PROFILE_CIRCLE.radius) * SCALE;
const CIRCLE_TOP =
  (BOMI_PROFILE_CIRCLE.centerY - BOMI_PROFILE_CIRCLE.radius) * SCALE;

type ViewMode = 'full' | 'profile';

interface BomiTryOnPreviewProps {
  // zIndex 오름차순. BLINK도 포함한다.
  layers: BomiItemImage[];
  slotOptions: {
    slot: BomiCreatableSlot;
    items: BomiItem[];
    pickedItemId: number | null;
  }[];
  onItemPick: (slot: BomiCreatableSlot, itemId: number | null) => void;
}

const BomiTryOnPreview = ({
  layers,
  slotOptions,
  onItemPick,
}: BomiTryOnPreviewProps) => {
  const [viewMode, setViewMode] = useState<ViewMode>('full');
  const [isBlinkShown, setIsBlinkShown] = useState(false);

  const hasBlinkLayer = layers.some(({ role }) => role === 'BLINK');
  const shownLayers = layers.filter(
    ({ role }) => isBlinkShown || role === 'BASE',
  );
  const isProfile = viewMode === 'profile';

  return (
    <Container>
      <Toolbar role="group" aria-label="보기 방식">
        <ViewButton
          type="button"
          isActive={!isProfile}
          aria-pressed={!isProfile}
          onClick={() => setViewMode('full')}
        >
          전신
        </ViewButton>
        <ViewButton
          type="button"
          isActive={isProfile}
          aria-pressed={isProfile}
          onClick={() => setViewMode('profile')}
        >
          원형 프로필
        </ViewButton>
        {hasBlinkLayer && (
          <CheckLabel>
            <input
              type="checkbox"
              checked={isBlinkShown}
              onChange={(event) => setIsBlinkShown(event.target.checked)}
            />
            깜빡임 겹쳐 보기
          </CheckLabel>
        )}
      </Toolbar>
      <Viewport
        role="img"
        aria-label="입혀 보기 미리보기"
        isProfile={isProfile}
        width={isProfile ? CIRCLE_DIAMETER : BOMI_IMAGE_SIZE.width * SCALE}
        height={isProfile ? CIRCLE_DIAMETER : BOMI_IMAGE_SIZE.height * SCALE}
      >
        <Stage
          left={isProfile ? -CIRCLE_LEFT : 0}
          top={isProfile ? -CIRCLE_TOP : 0}
        >
          {shownLayers.map(({ imageUrl, zIndex }) => (
            <Layer
              key={`${zIndex}-${imageUrl}`}
              src={imageUrl}
              alt=""
              draggable={false}
            />
          ))}
          {!isProfile && <ProfileGuide aria-hidden />}
        </Stage>
      </Viewport>
      <SlotPickers>
        {slotOptions.map(
          ({ slot: otherSlot, items: slotItems, pickedItemId }) => {
            const selectId = `bomi-try-on-${otherSlot}`;
            return (
              <SlotPicker key={otherSlot}>
                <PickerLabel htmlFor={selectId}>
                  {BOMI_SLOT_LABELS[otherSlot]}
                </PickerLabel>
                <PickerSelect
                  id={selectId}
                  value={pickedItemId ?? ''}
                  onChange={(event) =>
                    onItemPick(
                      otherSlot,
                      event.target.value ? Number(event.target.value) : null,
                    )
                  }
                >
                  {(!isBomiRequiredSlot(otherSlot) ||
                    pickedItemId === null) && <option value="">없음</option>}
                  {slotItems.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                      {!item.isVisible && ' (비공개)'}
                    </option>
                  ))}
                </PickerSelect>
              </SlotPicker>
            );
          },
        )}
      </SlotPickers>
    </Container>
  );
};

export default BomiTryOnPreview;

const Container = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.md};
  flex-direction: column;
  align-items: flex-start;
`;

const Toolbar = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  align-items: center;
`;

const ViewButton = styled.button<{ isActive: boolean }>`
  padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.md};
  border: 1px solid
    ${({ isActive, theme }) =>
      isActive ? theme.colors.primary : theme.colors.gray300};
  border-radius: ${({ theme }) => theme.borderRadius.full};

  background-color: ${({ isActive, theme }) =>
    isActive ? theme.colors.primary : theme.colors.white};
  color: ${({ isActive, theme }) =>
    isActive ? theme.colors.white : theme.colors.gray700};
  font-size: ${({ theme }) => theme.fontSize.sm};

  cursor: pointer;
`;

const CheckLabel = styled.label`
  display: inline-flex;
  gap: ${({ theme }) => theme.spacing.xs};
  align-items: center;

  color: ${({ theme }) => theme.colors.gray700};
  font-size: ${({ theme }) => theme.fontSize.sm};
`;

const Viewport = styled.div<{
  isProfile: boolean;
  width: number;
  height: number;
}>`
  overflow: hidden;
  position: relative;
  width: ${({ width }) => width}px;
  height: ${({ height }) => height}px;
  border: 1px solid ${({ theme }) => theme.colors.gray200};
  border-radius: ${({ isProfile, theme }) =>
    isProfile ? '50%' : theme.borderRadius.md};

  background-color: ${({ theme }) => theme.colors.gray100};
`;

const Stage = styled.div<{ left: number; top: number }>`
  position: absolute;
  top: ${({ top }) => top}px;
  left: ${({ left }) => left}px;
  width: ${BOMI_IMAGE_SIZE.width * SCALE}px;
  height: ${BOMI_IMAGE_SIZE.height * SCALE}px;
`;

// 레이어는 zIndex 순서로 정렬해 넣으므로 뒤에 오는 이미지가 위에 그려진다
const Layer = styled.img`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;

  user-select: none;
`;

const ProfileGuide = styled.div`
  position: absolute;
  top: ${CIRCLE_TOP}px;
  left: ${CIRCLE_LEFT}px;
  width: ${CIRCLE_DIAMETER}px;
  height: ${CIRCLE_DIAMETER}px;
  border: 1px dashed ${({ theme }) => theme.colors.gray400};
  border-radius: 50%;

  pointer-events: none;
`;

const SlotPickers = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.sm};

  grid-template-columns: repeat(2, minmax(0, 1fr));
`;

const SlotPicker = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.xs};
  flex-direction: column;
`;

const PickerLabel = styled.label`
  color: ${({ theme }) => theme.colors.gray600};
  font-size: ${({ theme }) => theme.fontSize.xs};
`;

const PickerSelect = styled.select`
  padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.sm};
  border: 1px solid ${({ theme }) => theme.colors.gray300};
  border-radius: ${({ theme }) => theme.borderRadius.sm};

  font-size: ${({ theme }) => theme.fontSize.sm};
`;
