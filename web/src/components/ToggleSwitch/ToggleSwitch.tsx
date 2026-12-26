import styled from '@emotion/styled';
import type { ComponentProps } from 'react';

type Size = 'small' | 'medium';

interface ToggleSwitchProps
  extends Omit<ComponentProps<'button'>, 'type' | 'role'> {
  checked: boolean;
  size?: Size;
}

// children을 넣으면 토글 왼쪽에 라벨로 보이고, 라벨을 눌러도 켜고 끌 수 있다.
// 라벨을 밖에 따로 두면 aria-label로 이름을 지정한다.
const ToggleSwitch = ({
  checked,
  size = 'medium',
  children,
  ...props
}: ToggleSwitchProps) => {
  return (
    <Container type="button" role="switch" aria-checked={checked} {...props}>
      {children}
      <Track checked={checked} size={size}>
        <Thumb checked={checked} size={size} />
      </Track>
    </Container>
  );
};

export default ToggleSwitch;

const TRACK_SIZES = {
  small: { width: 36, height: 20, padding: 2 },
  medium: { width: 51, height: 31, padding: 3 },
} as const;

const getThumbSize = (size: Size) =>
  TRACK_SIZES[size].height - TRACK_SIZES[size].padding * 2;

const getThumbOffset = (size: Size) =>
  TRACK_SIZES[size].width - TRACK_SIZES[size].height;

const Container = styled.button`
  display: flex;
  gap: 8px;
  align-items: center;

  transition: opacity 0.2s;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primaryBomBom};
    outline-offset: 2px;
  }
`;

const Track = styled.span<{ checked: boolean; size: Size }>`
  position: relative;
  width: ${({ size }) => TRACK_SIZES[size].width}px;
  height: ${({ size }) => TRACK_SIZES[size].height}px;
  border-radius: 16px;

  flex-shrink: 0;

  background-color: ${({ theme, checked }) =>
    checked ? theme.colors.primaryBomBom : theme.colors.disabledText};

  transition: background-color 0.3s;
`;

const Thumb = styled.span<{ checked: boolean; size: Size }>`
  position: absolute;
  top: ${({ size }) => TRACK_SIZES[size].padding}px;
  left: ${({ size }) => TRACK_SIZES[size].padding}px;
  width: ${({ size }) => getThumbSize(size)}px;
  height: ${({ size }) => getThumbSize(size)}px;
  border-radius: 50%;
  box-shadow: 0 2px 4px rgb(0 0 0 / 20%);

  background-color: ${({ theme }) => theme.colors.white};

  transform: translateX(
    ${({ checked, size }) => (checked ? getThumbOffset(size) : 0)}px
  );
  transition: transform 0.3s;
`;
