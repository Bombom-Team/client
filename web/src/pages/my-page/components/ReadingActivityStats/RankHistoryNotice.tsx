import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import { TREND_MONTH_COUNT } from '../../constants/readingActivity';
import InfoIcon from '#/assets/svg/info-circle.svg';

// 순위 이력이 없는 오래된 달을 볼 때, 순위가 없는 이유를 알려 준다.
// "순위 기록 없음"으로 쓰면 실제로 순위가 없었던 것처럼 읽히기 때문이다.
const RankHistoryNotice = () => {
  const { t } = useTranslation();
  return (
    <Container>
      <InfoIcon width={16} height={16} aria-hidden="true" />
      {t('my.activity.rankHistoryNotice', { months: TREND_MONTH_COUNT })}
    </Container>
  );
};

export default RankHistoryNotice;

const Container = styled.p`
  margin: 0;

  display: flex;
  gap: 4px;
  align-items: center;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4Regular};

  svg {
    flex-shrink: 0;
    color: ${({ theme }) => theme.colors.textTertiary};
  }
`;
