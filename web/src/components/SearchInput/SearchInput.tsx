import { theme } from '@bombom/shared/theme';
import styled from '@emotion/styled';
import { type ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';
import { useClickOutsideRef } from '@/hooks/useClickOutsideRef';
import ReadingGlassesIcon from '#/assets/svg/reading-glasses.svg';

interface SearchInputProps extends ComponentProps<'input'> {
  ref?: React.Ref<HTMLInputElement>;
  onBlur?: () => void;
}

const SearchInput = ({ ref, onBlur, ...props }: SearchInputProps) => {
  const { t } = useTranslation();
  const containerRef = useClickOutsideRef<HTMLDivElement>(onBlur || null);

  return (
    <Container ref={containerRef}>
      <ReadingGlassesIconWrapper>
        <ReadingGlassesIcon
          color={theme.colors.textTertiary}
          width={16}
          height={16}
        />
      </ReadingGlassesIconWrapper>
      <StyledInput
        ref={ref}
        type="search"
        aria-label={props['aria-label'] || t('components.search.label')}
        {...props}
      />
    </Container>
  );
};

export default SearchInput;

const Container = styled.div`
  position: relative;
  width: 100%;
  height: 32px;
`;

const ReadingGlassesIconWrapper = styled.div`
  position: absolute;
  top: 50%;
  left: 12px;

  transform: translateY(-50%);
`;

const StyledInput = styled.input`
  width: 100%;
  height: 100%;
  padding: 12px 42px;
  outline: none;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 14px;
  box-shadow:
    0 1px 3px 0 rgb(0 0 0 / 10%),
    0 1px 2px -1px rgb(0 0 0 / 10%);

  background-color: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Regular};

  transition: all 0.2s ease-in-out;

  &::placeholder {
    color: ${({ theme }) => theme.colors.textTertiary};
  }

  &:focus {
    box-shadow:
      0 1px 3px 0 rgb(0 0 0 / 10%),
      0 1px 2px -1px rgb(0 0 0 / 10%),
      0 0 0 2px ${({ theme }) => theme.colors.primaryBomBom}20;
    border-color: ${({ theme }) => theme.colors.primaryBomBom};
  }

  &:disabled {
    background-color: ${({ theme }) => theme.colors.disabledBackground};
    color: ${({ theme }) => theme.colors.textTertiary};

    cursor: not-allowed;
  }
`;
