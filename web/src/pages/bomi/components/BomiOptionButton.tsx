import styled from '@emotion/styled';
import { Check, Lock, LockOpen } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ReactNode } from 'react';

interface BomiOptionButtonProps {
  thumbnail: ReactNode;
  label: string;
  isSelected: boolean;
  // 잠긴 아이템은 자물쇠로 표시한다. 미리보기로 입어 볼 수는 있고 저장만 막는다(BomiEditor).
  isLocked?: boolean;
  // 특별 아이템 중 내가 받은 것. 잠금이 풀렸다는 것을 열린 자물쇠로 따로 보여 준다.
  isUnlocked?: boolean;
  onSelect: () => void;
}

// 옷장처럼 한 줄에 여러 칸을 보여주는 작은 선택 칸
const BomiOptionButton = ({
  thumbnail,
  label,
  isSelected,
  isLocked = false,
  isUnlocked = false,
  onSelect,
}: BomiOptionButtonProps) => {
  const { t } = useTranslation();
  const getAriaLabel = () => {
    if (isLocked) return `${label}, ${t('bomi.locked')}`;
    if (isUnlocked) return `${label}, ${t('bomi.unlocked')}`;
    return undefined;
  };

  return (
    <Container
      type="button"
      aria-pressed={isSelected}
      aria-label={getAriaLabel()}
      isSelected={isSelected}
      isLocked={isLocked}
      onClick={onSelect}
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
      {/* 오른쪽 위 한 자리에 잠김 > 선택 > 받은 특별 아이템 순으로 하나만 보여 준다 */}
      {isSelected && !isLocked && (
        <Badge aria-hidden isLocked={false}>
          <Check size={10} strokeWidth={3.2} />
        </Badge>
      )}
      {isUnlocked && !isSelected && (
        <UnlockedBadge aria-hidden>
          <LockOpen size={10} strokeWidth={2.8} />
        </UnlockedBadge>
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

  cursor: pointer;

  -webkit-tap-highlight-color: transparent;

  transition: transform 0.1s ease;

  &:active {
    transform: scale(0.96);
  }
`;

const Thumbnail = styled.div<{ isLocked: boolean }>`
  height: 72px;

  display: flex;
  align-items: center;
  justify-content: center;

  filter: ${({ isLocked }) => (isLocked ? 'grayscale(0.5)' : 'none')};

  opacity: ${({ isLocked }) => (isLocked ? 0.75 : 1)};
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

// 받은 특별 아이템 표시. 잠긴 아이템의 자물쇠와 같은 자리에 연한 초록으로 둔다.
const UnlockedBadge = styled.span`
  position: absolute;
  top: 4px;
  right: 4px;
  width: 20px;
  height: 20px;
  border-radius: 50%;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => `${theme.colors.success}26`};
  color: ${({ theme }) => theme.colors.success};
`;
