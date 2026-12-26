import { ChevronIcon } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import type { ChangeEvent } from 'react';

interface LeagueGroupSelectProps {
  groupNo: number;
  groupCount: number;
  onGroupSelect: (groupNo: number) => void;
}

// 제목 옆에 붙는 작은 알약이라 높이가 정해진 공용 Select 대신 브라우저 기본 선택 상자를 쓴다.
const LeagueGroupSelect = ({
  groupNo,
  groupCount,
  onGroupSelect,
}: LeagueGroupSelectProps) => {
  const { t } = useTranslation();

  const handleChange = (e: ChangeEvent<HTMLSelectElement>) => {
    onGroupSelect(Number(e.target.value));
  };

  return (
    <Container>
      <GroupSelect
        aria-label={t('ranking.league.groupSelectLabel')}
        value={groupNo}
        onChange={handleChange}
      >
        {Array.from({ length: groupCount }, (_, index) => (
          <GroupOption key={index + 1} value={index + 1}>
            {t('ranking.league.group', { groupNo: index + 1 })}
          </GroupOption>
        ))}
      </GroupSelect>
      <SelectIcon direction="down" width={16} height={16} />
    </Container>
  );
};

export default LeagueGroupSelect;

const Container = styled.span`
  position: relative;

  display: inline-flex;
  align-items: center;
`;

const GroupSelect = styled.select`
  height: 28px;
  padding: 0 28px 0 12px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 16px;

  background: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t4Bold};

  appearance: none;
  cursor: pointer;
`;

const GroupOption = styled.option`
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const SelectIcon = styled(ChevronIcon)`
  position: absolute;
  right: 8px;

  color: ${({ theme }) => theme.colors.textTertiary};

  pointer-events: none;
`;
