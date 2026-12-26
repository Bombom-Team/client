import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';

interface YearlySummaryCardProps {
  year: number;
  isClosed: boolean;
  readerCount: number;
  readCount: number;
}

const YearlySummaryCard = ({
  year,
  isClosed,
  readerCount,
  readCount,
}: YearlySummaryCardProps) => {
  const { t } = useTranslation();

  return (
    <Container>
      <Label>{t('ranking.readingKing.yearly.title', { year })}</Label>
      <Summary>
        {isClosed
          ? t('ranking.readingKing.yearly.closedReaders', {
              year,
              count: readerCount,
            })
          : t('ranking.readingKing.yearly.readers', { count: readerCount })}
        <br />
        {t('ranking.readingKing.yearly.reads', { count: readCount })}
      </Summary>
    </Container>
  );
};

export default YearlySummaryCard;

const Container = styled.section`
  padding: 16px;
  border-radius: 16px;

  display: flex;
  gap: 4px;
  flex-direction: column;

  background: #fff6d6;
`;

const Label = styled.h2`
  color: #9a6400;
  font: ${({ theme }) => theme.fonts.t3Bold};
`;

const Summary = styled.p`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t7Bold};
`;
