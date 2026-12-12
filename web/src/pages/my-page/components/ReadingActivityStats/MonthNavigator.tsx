import { ChevronIcon } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/libs/i18n/useLocale';
import { formatYearMonthLabel } from '@/utils/date';
import type { ViewMonth } from '../../types/viewMonth';

interface MonthNavigatorProps {
  viewMonth: ViewMonth;
  canMovePrev: boolean;
  canMoveNext: boolean;
  onMovePrev: () => void;
  onMoveNext: () => void;
}

const MonthNavigator = ({
  viewMonth,
  canMovePrev,
  canMoveNext,
  onMovePrev,
  onMoveNext,
}: MonthNavigatorProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  return (
    <Container>
      <NavButton
        type="button"
        aria-label={t('my.activity.prevMonth')}
        onClick={onMovePrev}
        disabled={!canMovePrev}
      >
        <ChevronIcon direction="left" width={16} height={16} />
      </NavButton>
      <MonthLabel aria-live="polite">
        {formatYearMonthLabel(viewMonth.year, viewMonth.month, locale)}
      </MonthLabel>
      <NavButton
        type="button"
        aria-label={t('my.activity.nextMonth')}
        onClick={onMoveNext}
        disabled={!canMoveNext}
      >
        <ChevronIcon direction="right" width={16} height={16} />
      </NavButton>
    </Container>
  );
};

export default MonthNavigator;

const Container = styled.div`
  padding: 4px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 12px;

  display: flex;
  gap: 4px;
  flex-shrink: 0;
  align-items: center;

  background-color: ${({ theme }) => theme.colors.white};
`;

const NavButton = styled.button`
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 8px;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: transparent;
  color: ${({ theme }) => theme.colors.textPrimary};

  cursor: pointer;

  &:disabled {
    color: ${({ theme }) => theme.colors.disabledText};
    cursor: not-allowed;
  }

  &:hover:not(:disabled) {
    background-color: ${({ theme }) => theme.colors.backgroundHover};
  }
`;

const MonthLabel = styled.span`
  min-width: 84px;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Bold};
  text-align: center;
`;
