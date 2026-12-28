import styled from '@emotion/styled';
import type { BomiLayerDraft } from '../types/bomiLayerDraft';

interface BomiLayerFieldProps {
  layer: BomiLayerDraft;
  onFileSelect: (key: string, file: File) => void;
  onZIndexChange: (key: string, zIndexInput: string) => void;
  onToggle: (key: string, isEnabled: boolean) => void;
}

const BomiLayerField = ({
  layer,
  onFileSelect,
  onZIndexChange,
  onToggle,
}: BomiLayerFieldProps) => {
  const {
    key,
    label,
    role,
    isOptional,
    isEnabled,
    status,
    errorMessage,
    notice,
  } = layer;
  const fileInputId = `bomi-layer-file-${key}`;
  const zIndexInputId = `bomi-layer-z-${key}`;

  return (
    <Container isEnabled={isEnabled}>
      <Header>
        <Name>
          {label}
          {role === 'BLINK' && <RoleTag>깜빡임</RoleTag>}
          {!isOptional && <RoleTag>필수</RoleTag>}
        </Name>
        {isOptional && (
          <ToggleLabel>
            <input
              type="checkbox"
              checked={isEnabled}
              onChange={(event) => onToggle(key, event.target.checked)}
            />
            사용
          </ToggleLabel>
        )}
      </Header>
      {isEnabled && (
        <Body>
          <FieldLabel htmlFor={fileInputId}>이미지(PNG·AVIF)</FieldLabel>
          <input
            id={fileInputId}
            type="file"
            accept="image/png,image/avif,.png,.avif"
            disabled={status === 'processing'}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) onFileSelect(key, file);
              event.target.value = '';
            }}
          />
          <FieldLabel htmlFor={zIndexInputId}>z-index</FieldLabel>
          <ZIndexInput
            id={zIndexInputId}
            type="number"
            step={1}
            value={layer.zIndexInput}
            onChange={(event) => onZIndexChange(key, event.target.value)}
          />
          {notice && <Notice>{notice}</Notice>}
          <Status role="status" status={status}>
            {status === 'processing' && '검사·변환 중...'}
            {status === 'ready' &&
              `준비됨 (${((layer.file?.size ?? 0) / 1024).toFixed(0)}KB AVIF)`}
            {status === 'error' && errorMessage}
          </Status>
        </Body>
      )}
    </Container>
  );
};

export default BomiLayerField;

const Container = styled.div<{ isEnabled: boolean }>`
  padding: ${({ theme }) => theme.spacing.md};
  border: 1px solid ${({ theme }) => theme.colors.gray200};
  border-radius: ${({ theme }) => theme.borderRadius.md};

  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  flex-direction: column;

  background-color: ${({ isEnabled, theme }) =>
    isEnabled ? theme.colors.white : theme.colors.gray50};
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Name = styled.span`
  display: inline-flex;
  gap: ${({ theme }) => theme.spacing.xs};
  align-items: center;

  color: ${({ theme }) => theme.colors.gray900};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  font-size: ${({ theme }) => theme.fontSize.sm};
`;

const RoleTag = styled.span`
  padding: 0 ${({ theme }) => theme.spacing.xs};
  border-radius: ${({ theme }) => theme.borderRadius.sm};

  background-color: ${({ theme }) => theme.colors.gray100};
  color: ${({ theme }) => theme.colors.gray600};
  font-weight: ${({ theme }) => theme.fontWeight.normal};
  font-size: ${({ theme }) => theme.fontSize.xs};
`;

const ToggleLabel = styled.label`
  display: inline-flex;
  gap: ${({ theme }) => theme.spacing.xs};
  align-items: center;

  color: ${({ theme }) => theme.colors.gray700};
  font-size: ${({ theme }) => theme.fontSize.sm};
`;

const Body = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.sm};
  align-items: center;

  grid-template-columns: 120px 1fr;
`;

const FieldLabel = styled.label`
  color: ${({ theme }) => theme.colors.gray600};
  font-size: ${({ theme }) => theme.fontSize.xs};
`;

const ZIndexInput = styled.input`
  width: 96px;
  padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.sm};
  border: 1px solid ${({ theme }) => theme.colors.gray300};
  border-radius: ${({ theme }) => theme.borderRadius.sm};

  font-size: ${({ theme }) => theme.fontSize.sm};
`;

const Notice = styled.p`
  color: ${({ theme }) => theme.colors.warning};
  font-size: ${({ theme }) => theme.fontSize.xs};

  grid-column: 1 / -1;
`;

const Status = styled.p<{ status: BomiLayerDraft['status'] }>`
  color: ${({ status, theme }) => {
    if (status === 'error') return theme.colors.error;
    if (status === 'ready') return theme.colors.success;
    return theme.colors.gray500;
  }};
  font-size: ${({ theme }) => theme.fontSize.xs};

  grid-column: 1 / -1;
`;
