import styled from '@emotion/styled';
import type { AppTheme } from '../../core/theme';
import type { ChangeEvent, PropsWithChildren } from 'react';

type ColorKey = keyof AppTheme['colors'];
type Variant = 'filled' | 'outlined';

interface CheckboxProps {
  id: string;
  checked: boolean;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  color?: ColorKey;
  variant?: Variant;
}

const Checkbox = ({
  id,
  checked,
  onChange,
  color = 'primaryBomBom',
  variant = 'filled',
  children,
}: PropsWithChildren<CheckboxProps>) => {
  return (
    <CheckboxWrapper>
      <HiddenCheckbox
        id={id}
        type="checkbox"
        checked={checked}
        onChange={onChange}
        color={color}
      />
      <CheckboxLabel htmlFor={id} checked={checked}>
        <CheckboxSquare checked={checked} color={color} variant={variant}>
          {checked &&
            (variant === 'outlined' ? (
              <OutlinedCheckMark viewBox="0 0 12 12" color={color} aria-hidden>
                <path d="M2.5 6.5 5 9l4.5-5.5" />
              </OutlinedCheckMark>
            ) : (
              <CheckMark>✓</CheckMark>
            ))}
        </CheckboxSquare>
        {children}
      </CheckboxLabel>
    </CheckboxWrapper>
  );
};

export default Checkbox;

const CheckboxWrapper = styled.div`
  display: flex;
  align-items: center;
`;

const HiddenCheckbox = styled.input<{ color: ColorKey }>`
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  padding: 0;
  border: 0;

  appearance: none;
  opacity: 0;
  pointer-events: none;

  &:focus-visible + label {
    outline: 2px solid ${({ theme, color }) => theme.colors[color]};
    outline-offset: 2px;
  }
`;

const CheckboxLabel = styled.label<{ checked: boolean }>`
  display: flex;
  gap: 8px;
  align-items: center;

  cursor: pointer;
  user-select: none;
`;

const CheckboxSquare = styled.div<{
  checked: boolean;
  color: ColorKey;
  variant: Variant;
}>`
  width: 20px;
  height: 20px;
  border: 2px solid
    ${({ theme, checked, color }) =>
      checked ? theme.colors[color] : theme.colors.stroke};
  border-radius: 4px;

  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme, checked, color, variant }) =>
    checked && variant === 'filled' ? theme.colors[color] : theme.colors.white};

  transition: all 0.2s ease;
`;

const OutlinedCheckMark = styled('svg', {
  shouldForwardProp: (prop) => prop !== 'color',
})<{ color: ColorKey }>`
  width: 12px;
  height: 12px;

  fill: none;
  stroke: ${({ theme, color }) => theme.colors[color]};
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 2;
`;

const CheckMark = styled.span`
  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;
