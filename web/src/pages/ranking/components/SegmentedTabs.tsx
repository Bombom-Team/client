import styled from '@emotion/styled';

interface SegmentedTabOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedTabsProps<T extends string> {
  label: string;
  options: readonly SegmentedTabOption<T>[];
  selectedValue: T;
  onSelect: (value: T) => void;
}

const SegmentedTabs = <T extends string>({
  label,
  options,
  selectedValue,
  onSelect,
}: SegmentedTabsProps<T>) => (
  <Container role="tablist" aria-label={label}>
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

export default SegmentedTabs;

const Container = styled.div`
  width: 100%;
  padding: 4px;
  border-radius: 32px;

  display: flex;
  gap: 4px;

  background: ${({ theme }) => theme.colors.dividers};
`;

const TabButton = styled.button<{ selected: boolean }>`
  min-width: 0;
  min-height: 36px;
  padding: 4px;
  border-radius: 32px;
  box-shadow: ${({ selected }) =>
    selected ? '0 1px 3px rgb(0 0 0 / 12%)' : 'none'};

  flex: 1;

  background: ${({ selected, theme }) =>
    selected ? theme.colors.white : 'transparent'};
  color: ${({ selected, theme }) =>
    selected ? theme.colors.textPrimary : theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t4Bold};

  cursor: pointer;
  transition:
    background-color 0.2s ease,
    color 0.2s ease;
`;
