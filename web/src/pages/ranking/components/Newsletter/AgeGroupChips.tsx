import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { MOBILE_HORIZONTAL_PADDING } from '@/components/PageLayout/PageLayout.constants';
import type { NewsletterRankingAgeGroup } from '@/apis/newsletters/newsletters.api';

const AGE_GROUPS = [
  'ALL',
  'AGE10S',
  'AGE20S',
  'AGE30S',
  'AGE40S',
  'AGE50PLUS',
] as const satisfies readonly NewsletterRankingAgeGroup[];

interface AgeGroupChipsProps {
  selectedAgeGroup: NewsletterRankingAgeGroup;
  // 전체를 뺀 연령대가 잠겨 있는지. 잠긴 칩을 누르면 부모가 안내를 연다.
  isAgeLocked: boolean;
  onSelect: (ageGroup: NewsletterRankingAgeGroup) => void;
}

const AgeGroupChips = ({
  selectedAgeGroup,
  isAgeLocked,
  onSelect,
}: AgeGroupChipsProps) => {
  const { t } = useTranslation();
  const device = useDevice();

  return (
    <Container
      role="group"
      aria-label={t('ranking.newsletter.ageLabel')}
      isPhone={device === 'mobile'}
    >
      {AGE_GROUPS.map((ageGroup) => {
        const isLocked = isAgeLocked && ageGroup !== 'ALL';
        const isSelected = ageGroup === selectedAgeGroup;
        const label = t(`ranking.newsletter.age.${ageGroup}`);

        return (
          <AgeChip
            key={ageGroup}
            type="button"
            aria-pressed={isSelected}
            aria-label={
              isLocked
                ? t('ranking.newsletter.lockedAge', { age: label })
                : undefined
            }
            selected={isSelected}
            locked={isLocked}
            onClick={() => onSelect(ageGroup)}
          >
            {isLocked && <Lock size={12} fill="currentColor" />}
            {label}
          </AgeChip>
        );
      })}
    </Container>
  );
};

export default AgeGroupChips;

/* 한 줄에 다 들어가지 않으면 옆으로 민다. 휴대폰은 화면 양 끝까지 밀린다. */
const Container = styled.div<{ isPhone: boolean }>`
  margin: ${({ isPhone }) =>
    isPhone ? `0 -${MOBILE_HORIZONTAL_PADDING}px` : '0'};
  padding: ${({ isPhone }) =>
    isPhone ? `0 ${MOBILE_HORIZONTAL_PADDING}px` : '0'};

  display: flex;
  gap: 8px;

  overflow-x: auto;
  overscroll-behavior-x: contain;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const AgeChip = styled.button<{ selected: boolean; locked: boolean }>`
  min-height: 36px;
  padding: 4px 16px;
  border-radius: 20px;

  display: inline-flex;
  gap: 4px;
  flex-shrink: 0;
  align-items: center;

  background: ${({ selected, locked, theme }) => {
    if (selected) return theme.colors.textPrimary;
    return locked ? theme.colors.backgroundHover : theme.colors.dividers;
  }};
  color: ${({ selected, locked, theme }) => {
    if (selected) return theme.colors.white;
    return locked ? theme.colors.disabledText : theme.colors.textSecondary;
  }};
  font: ${({ theme }) => theme.fonts.t4Bold};
  white-space: nowrap;

  cursor: pointer;
`;
