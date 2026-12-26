import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { MOBILE_HORIZONTAL_PADDING } from '@/components/PageLayout/PageLayout.constants';

interface UnderlineTabOption<T extends string> {
  value: T;
  label: string;
}

interface UnderlineTabsProps<T extends string> {
  label: string;
  options: readonly UnderlineTabOption<T>[];
  selectedValue: T;
  onSelect: (value: T) => void;
}

const UnderlineTabs = <T extends string>({
  label,
  options,
  selectedValue,
  onSelect,
}: UnderlineTabsProps<T>) => {
  const device = useDevice();

  return (
    <Container role="tablist" aria-label={label} isPhone={device === 'mobile'}>
      {options.map((option) => {
        const isSelected = option.value === selectedValue;

        return (
          <TabButton
            key={option.value}
            type="button"
            role="tab"
            aria-selected={isSelected}
            selected={isSelected}
            onClick={() => onSelect(option.value)}
          >
            {option.label}
          </TabButton>
        );
      })}
    </Container>
  );
};

export default UnderlineTabs;

/* 휴대폰은 아래 선이 화면 양 끝까지 이어진다. */
const Container = styled.div<{ isPhone: boolean }>`
  margin: ${({ isPhone }) =>
    isPhone ? `0 -${MOBILE_HORIZONTAL_PADDING}px` : '0'};
  padding: ${({ isPhone }) =>
    isPhone ? `0 ${MOBILE_HORIZONTAL_PADDING}px` : '0'};
  border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};

  display: flex;
`;

const TabButton = styled.button<{ selected: boolean }>`
  min-width: 0;
  min-height: 44px;
  margin-bottom: -1px;
  padding: 4px;
  border-bottom: 2px solid
    ${({ selected, theme }) =>
      selected ? theme.colors.textPrimary : 'transparent'};

  flex: 1;

  background: none;
  color: ${({ selected, theme }) =>
    selected ? theme.colors.textPrimary : theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t5Bold};

  cursor: pointer;
  transition: color 0.2s ease;
`;
