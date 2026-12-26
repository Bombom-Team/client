import styled from '@emotion/styled';
import { Check, Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ReactNode } from 'react';

interface BomiOptionButtonProps {
  thumbnail: ReactNode;
  label: string;
  isSelected: boolean;
  // 잠긴 아이템은 자물쇠로 표시하고 선택되지 않는다. 이유는 목록 위 안내 문구로 보여준다.
  isLocked?: boolean;
  onSelect: () => void;
}

// 옷장처럼 한 줄에 여러 칸을 보여주는 작은 선택 칸
const BomiOptionButton = ({
  thumbnail,
  label,
  isSelected,
  isLocked = false,
  onSelect,
}: BomiOptionButtonProps) => {
  const { t } = useTranslation();

  const handleClick = () => {
    if (isLocked) return;
    onSelect();
  };

  return (
    <Container
      type="button"
      aria-pressed={isSelected}
      aria-disabled={isLocked}
      aria-label={isLocked ? `${label}, ${t('bomi.locked')}` : undefined}
      isSelected={isSelected}
      isLocked={isLocked}
      onClick={handleClick}
    >
      <Thumbnail aria-hidden isLocked={isLocked}>
        {thumbnail}
      </Thumbnail>
      <Label>{label}</Label>
      {isLocked && (
        <Badge aria-hidden isLocked>
          <Lock size={10} strokeWidth={2.8} />
        </Badge>
      )}
      {isSelected && !isLocked && (
        <Badge aria-hidden isLocked={false}>
          <Check size={10} strokeWidth={3.2} />
        </Badge>
      )}
    </Container>
  );
};

export default BomiOptionButton;

const Container = styled.button<{ isSelected: boolean; isLocked: boolean }>`
  position: relative;
  min-width: 0;
  padding: 8px 4px;
  border: 2px solid
    ${({ isSelected, theme }) =>
      isSelected ? theme.colors.primaryBomBom : theme.colors.dividers};
  border-radius: 12px;

  display: flex;
  gap: 4px;
  flex-direction: column;
  align-items: center;

  background-color: ${({ isSelected, isLocked, theme }) => {
    if (isSelected) return theme.colors.primaryInfo;
    if (isLocked) return theme.colors.disabledBackground;
    return theme.colors.white;
  }};

  cursor: ${({ isLocked }) => (isLocked ? 'not-allowed' : 'pointer')};

  -webkit-tap-highlight-color: transparent;

  transition: transform 0.1s ease;

  &:active {
    transform: ${({ isLocked }) => (isLocked ? 'none' : 'scale(0.96)')};
  }
`;

const Thumbnail = styled.div<{ isLocked: boolean }>`
  height: 72px;

  display: flex;
  align-items: center;
  justify-content: center;

  filter: ${({ isLocked }) => (isLocked ? 'grayscale(0.9)' : 'none')};

  opacity: ${({ isLocked }) => (isLocked ? 0.5 : 1)};
`;

const Label = styled.span`
  overflow: hidden;
  max-width: 100%;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t3SemiBold};
  text-align: center;
  white-space: nowrap;

  text-overflow: ellipsis;
`;

const Badge = styled.span<{ isLocked: boolean }>`
  position: absolute;
  top: 4px;
  right: 4px;
  width: 20px;
  height: 20px;
  border-radius: 50%;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ isLocked, theme }) =>
    isLocked ? theme.colors.textPrimary : theme.colors.primaryBomBom};
  color: ${({ theme }) => theme.colors.white};
`;
