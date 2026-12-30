import styled from '@emotion/styled';
import { useNavigate } from '@tanstack/react-router';
import { useMemo, useState } from 'react';
import { FiHelpCircle } from 'react-icons/fi';
import BomiItemGuideModal from './BomiItemGuideModal';
import BomiLayerField from './BomiLayerField';
import BomiReferenceDownloads from './BomiReferenceDownloads';
import BomiTryOnPreview from './BomiTryOnPreview';
import { BOMI_SLOT_LABELS } from '../constants/bomi';
import {
  BOMI_CREATABLE_SLOTS,
  MAX_BOMI_ITEM_NAME_LENGTH,
} from '../constants/bomiLayers';
import { useBomiLayerDrafts } from '../hooks/useBomiLayerDrafts';
import { useBomiTryOnLayers } from '../hooks/useBomiTryOnLayers';
import { useCreateBomiItemMutation } from '../hooks/useCreateBomiItemMutation';
import { getBomiLayerAutoFill } from '../utils/bomiLayerFileName';
import { getBomiItemFormBlocker } from '../utils/bomiLayers';
import { Button } from '@/components/Button';
import type { BomiCreatableSlot } from '../constants/bomiLayers';

const INITIAL_SLOT: BomiCreatableSlot = 'HEAD';

const BomiItemCreateForm = () => {
  const navigate = useNavigate();
  const [slot, setSlot] = useState<BomiCreatableSlot>(INITIAL_SLOT);
  const [name, setName] = useState('');
  const [isBasic, setIsBasic] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const {
    layers,
    resetLayers,
    selectFile,
    setNotice,
    changeZIndex,
    toggleLayer,
  } = useBomiLayerDrafts(INITIAL_SLOT);
  const { mutate: createItem, isPending: isCreating } =
    useCreateBomiItemMutation({
      onCreated: (item) =>
        navigate({ to: '/bomi', search: { slot: item.slot } }),
    });

  const blocker = getBomiItemFormBlocker({ name, slot, layers });
  const enabledLayers = layers.filter(({ isEnabled }) => isEnabled);
  const newLayers = useMemo(
    () =>
      layers.flatMap(({ isEnabled, objectUrl, zIndexInput, role }) =>
        isEnabled && objectUrl
          ? [{ imageUrl: objectUrl, zIndex: Number(zIndexInput), role }]
          : [],
      ),
    [layers],
  );
  const tryOn = useBomiTryOnLayers({ slot, newLayers });

  const handleSlotChange = (nextSlot: BomiCreatableSlot) => {
    setSlot(nextSlot);
    resetLayers(nextSlot);
  };

  const handleFileSelect = (key: string, file: File) => {
    const autoFill = getBomiLayerAutoFill({
      fileName: file.name,
      currentSlot: slot,
      selectedKey: key,
      hasFilledLayer: layers.some(
        ({ status }) => status === 'ready' || status === 'processing',
      ),
    });
    if (autoFill.kind === 'skip') {
      setNotice(key, autoFill.notice);
      return;
    }
    const { targetSlot, targetKey, zIndex, notice } = autoFill;
    if (targetSlot !== slot) handleSlotChange(targetSlot);
    toggleLayer(targetKey, true);
    changeZIndex(targetKey, String(zIndex));
    setNotice(targetKey, notice);
    if (targetKey !== key) setNotice(key, null);
    selectFile(targetKey, file);
  };

  const handleSubmit = () => {
    if (blocker || isCreating) return;
    const grantNotice = isBasic
      ? '기본 아이템: 모든 회원이 바로 가지게 됩니다.'
      : '특별 아이템: 부여한 회원만 가집니다. 저장 후 회원에게 부여해 주세요.';
    if (
      !confirm(
        `${BOMI_SLOT_LABELS[slot]} 슬롯에 ${name.trim()}을(를) 등록할까요?\n${grantNotice}`,
      )
    ) {
      return;
    }
    createItem({
      name: name.trim(),
      slot,
      isBasic,
      layers: enabledLayers.flatMap(({ file, zIndexInput, role }) =>
        file ? [{ file, zIndex: Number(zIndexInput), role }] : [],
      ),
    });
  };

  return (
    <Container>
      <FormColumn>
        <GuideRow>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setIsGuideOpen(true)}
          >
            <FiHelpCircle aria-hidden />
            만드는 방법과 AI 프롬프트
          </Button>
        </GuideRow>

        <Field>
          <Label htmlFor="bomi-new-slot">슬롯</Label>
          <Select
            id="bomi-new-slot"
            value={slot}
            disabled={isCreating}
            onChange={(event) =>
              handleSlotChange(event.target.value as BomiCreatableSlot)
            }
          >
            {BOMI_CREATABLE_SLOTS.map((creatableSlot) => (
              <option key={creatableSlot} value={creatableSlot}>
                {BOMI_SLOT_LABELS[creatableSlot]}
              </option>
            ))}
          </Select>
        </Field>

        <Field>
          <Label htmlFor="bomi-new-name">이름</Label>
          <Input
            id="bomi-new-name"
            value={name}
            maxLength={MAX_BOMI_ITEM_NAME_LENGTH}
            placeholder={`${MAX_BOMI_ITEM_NAME_LENGTH}자 이하`}
            disabled={isCreating}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>

        <Field as="fieldset">
          <Label as="legend">지급 방식</Label>
          <RadioRow>
            <RadioLabel>
              <input
                type="radio"
                name="bomi-new-grant"
                checked={isBasic}
                disabled={isCreating}
                onChange={() => setIsBasic(true)}
              />
              기본 (모든 회원이 가짐)
            </RadioLabel>
            <RadioLabel>
              <input
                type="radio"
                name="bomi-new-grant"
                checked={!isBasic}
                disabled={isCreating}
                onChange={() => setIsBasic(false)}
              />
              특별 (부여한 회원만 가짐)
            </RadioLabel>
          </RadioRow>
        </Field>

        <Field>
          <Label as="span">레이어</Label>
          <Hint>
            PNG를 고르면 검사 후 AVIF로 바꿉니다. 900×1230, 투명 배경, 변환 후
            1MB 이하여야 합니다.
          </Hint>
          {layers.map((layer) => (
            <BomiLayerField
              key={`${slot}-${layer.key}`}
              layer={layer}
              onFileSelect={handleFileSelect}
              onZIndexChange={changeZIndex}
              onToggle={toggleLayer}
            />
          ))}
        </Field>

        <SubmitRow>
          <Button
            disabled={blocker !== null || isCreating}
            onClick={handleSubmit}
          >
            {isCreating ? '저장 중...' : '아이템 추가'}
          </Button>
          {blocker && !isCreating && <Hint>{blocker}</Hint>}
        </SubmitRow>
        <Hint>저장하면 바로 공개되고, 슬롯의 맨 뒤 순서로 들어갑니다.</Hint>
      </FormColumn>

      <PreviewColumn>
        <Label as="span">입혀 보기</Label>
        <BomiReferenceDownloads
          bodyLayers={tryOn.bodyLayers}
          outfitLayers={tryOn.layers}
        />
        <BomiTryOnPreview
          layers={tryOn.layers}
          slotOptions={tryOn.slotOptions}
          onItemPick={tryOn.pickItem}
        />
      </PreviewColumn>

      {isGuideOpen && (
        <BomiItemGuideModal
          bodyLayers={tryOn.bodyLayers}
          outfitLayers={tryOn.layers}
          onClose={() => setIsGuideOpen(false)}
        />
      )}
    </Container>
  );
};

export default BomiItemCreateForm;

const Container = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.xl};
  flex-wrap: wrap;
  align-items: flex-start;
`;

const FormColumn = styled.div`
  min-width: 360px;

  display: flex;
  gap: ${({ theme }) => theme.spacing.lg};
  flex: 1;
  flex-direction: column;
`;

const PreviewColumn = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  flex-direction: column;
`;

const GuideRow = styled.div`
  display: flex;
`;

const Field = styled.div`
  margin: 0;
  padding: 0;
  border: none;

  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  flex-direction: column;
`;

const Label = styled.label`
  padding: 0;

  color: ${({ theme }) => theme.colors.gray700};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  font-size: ${({ theme }) => theme.fontSize.sm};
`;

const Select = styled.select`
  max-width: 240px;
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  border: 1px solid ${({ theme }) => theme.colors.gray300};
  border-radius: ${({ theme }) => theme.borderRadius.md};

  font-size: ${({ theme }) => theme.fontSize.base};
`;

const Input = styled.input`
  max-width: 400px;
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  border: 1px solid ${({ theme }) => theme.colors.gray300};
  border-radius: ${({ theme }) => theme.borderRadius.md};

  font-size: ${({ theme }) => theme.fontSize.base};

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const RadioRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.lg};
`;

const RadioLabel = styled.label`
  display: inline-flex;
  gap: ${({ theme }) => theme.spacing.xs};
  align-items: center;

  color: ${({ theme }) => theme.colors.gray700};
  font-size: ${({ theme }) => theme.fontSize.sm};
`;

const Hint = styled.p`
  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.xs};
`;

const SubmitRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.md};
  align-items: center;
`;
