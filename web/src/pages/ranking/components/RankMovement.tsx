import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';

interface RankMovementProps {
  // 양수면 어제보다 올랐고 음수면 내려갔다. 견줄 어제 순위가 없으면 null이다.
  rankChange: number | null;
  isNew: boolean;
}

// 순위 숫자 아래에 붙는 작은 변동 표시. 그대로면 아무것도 보여 주지 않는다.
const RankMovement = ({ rankChange, isNew }: RankMovementProps) => {
  const { t } = useTranslation();

  if (isNew)
    return (
      <Container
        role="img"
        direction="up"
        aria-label={t('ranking.movement.new')}
      >
        NEW
      </Container>
    );
  if (!rankChange) return null;

  const isUp = rankChange > 0;
  const count = Math.abs(rankChange);

  return (
    <Container
      role="img"
      direction={isUp ? 'up' : 'down'}
      aria-label={t(isUp ? 'ranking.movement.up' : 'ranking.movement.down', {
        count,
      })}
    >
      <Arrow direction={isUp ? 'up' : 'down'} />
      {count}
    </Container>
  );
};

export default RankMovement;

const Container = styled.span<{ direction: 'up' | 'down' }>`
  display: flex;
  gap: 2px;
  align-items: center;

  color: ${({ direction, theme }) =>
    direction === 'up' ? theme.colors.primaryDark : theme.colors.chartBlue};
  font: ${({ theme }) => theme.fonts.t1Bold};
`;

const Arrow = styled.span<{ direction: 'up' | 'down' }>`
  width: 8px;
  height: 5px;

  background: currentcolor;

  clip-path: ${({ direction }) =>
    direction === 'up'
      ? 'polygon(50% 0, 100% 100%, 0 100%)'
      : 'polygon(0 0, 100% 0, 50% 100%)'};
`;
