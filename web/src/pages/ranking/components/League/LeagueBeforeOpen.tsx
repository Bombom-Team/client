import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import LeagueGem from '@/components/LeagueGem/LeagueGem';
import { TOP_LEAGUE_TIER } from '@/constants/league';
import { useLocale } from '@/libs/i18n/useLocale';
import { formatMonthDayLabel } from '@/utils/date';

interface LeagueBeforeOpenProps {
  // 첫 주의 월요일(yyyy-MM-dd)
  startDate: string;
}

const LeagueBeforeOpen = ({ startDate }: LeagueBeforeOpenProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  const [, month = 1, day = 1] = startDate.split('-').map(Number);

  return (
    <Container>
      <LeagueGem tier={TOP_LEAGUE_TIER} size={68} />
      <Title>{t('ranking.league.beforeOpen.title')}</Title>
      <Description>
        {t('ranking.league.beforeOpen.description', {
          date: formatMonthDayLabel(month, day, locale),
        })}
      </Description>
    </Container>
  );
};

export default LeagueBeforeOpen;

const Container = styled.section`
  padding: 48px 16px;

  display: flex;
  gap: 8px;
  flex-direction: column;
  align-items: center;

  text-align: center;
`;

const Title = styled.h2`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t8Bold};
`;

const Description = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};

  word-break: keep-all;
`;
