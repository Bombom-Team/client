import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import RankerBomi from '../RankerBomi';
import type { ReadingKingRank } from '../../types/readingKing';

interface PodiumStyle {
  background: string;
  textColor: string;
}

const GOLD_STYLE: PodiumStyle = {
  background: 'linear-gradient(#ffe08a, #f2b632)',
  textColor: '#4a3200',
};

// 공동 순위면 같은 색 단상이 두 개 나온다. 색은 순위, 높이는 선 자리(position)를 따른다.
const PODIUM_STYLES: Record<number, PodiumStyle> = {
  1: GOLD_STYLE,
  2: {
    background: 'linear-gradient(#eef0f2, #c3c8cd)',
    textColor: '#2e3338',
  },
  3: {
    background: 'linear-gradient(#f0c6a4, #d19a6e)',
    textColor: '#43230d',
  },
};

// 단상 높이는 선 자리를 따른다. 1위 자리가 가장 높다.
const PODIUM_HEIGHTS: Record<number, number> = { 1: 116, 2: 96, 3: 84 };
const LOWEST_PODIUM_HEIGHT = 84;

// 시상대에 선 차례별 칸. 1등이 가운데다.
const GRID_COLUMNS: Record<number, number> = { 1: 2, 2: 1, 3: 3 };

// 1위 봄이를 조금 더 크게 세운다
const BOMI_HEIGHT = { center: 176, side: 140 };

interface PodiumCardProps {
  item: ReadingKingRank;
  // 시상대에 선 차례. 공동 순위가 있으면 rank와 다를 수 있다.
  position: number;
}

const PodiumCard = ({ item, position }: PodiumCardProps) => {
  const { t } = useTranslation();
  const { rank, nickname, podiumText, bomi } = item;
  const isCenter = position === 1;
  const { background, textColor } = PODIUM_STYLES[rank] ?? GOLD_STYLE;
  const bomiHeight = isCenter ? BOMI_HEIGHT.center : BOMI_HEIGHT.side;

  return (
    <Container column={GRID_COLUMNS[position] ?? position}>
      <BomiWrapper aria-hidden height={bomiHeight}>
        <RankerBomi bomi={bomi} size={bomiHeight} />
      </BomiWrapper>
      <Stand
        standBackground={background}
        textColor={textColor}
        height={PODIUM_HEIGHTS[position] ?? LOWEST_PODIUM_HEIGHT}
      >
        {/* 색만으로 순위를 구분하지 않도록 숫자를 함께 쓴다 */}
        <Rank>
          <RankNumber aria-hidden>{rank}</RankNumber>
          <VisuallyHidden>
            {t('ranking.readingKing.rank', { rank })}
          </VisuallyHidden>
        </Rank>
        <Nickname isCenter={isCenter}>{nickname}</Nickname>
        <ValueText>{podiumText}</ValueText>
      </Stand>
    </Container>
  );
};

export default PodiumCard;

const Container = styled.li<{ column: number }>`
  min-width: 0;

  display: flex;
  flex-direction: column;
  align-items: center;

  grid-column: ${({ column }) => column};
  grid-row: 1;
`;

// 봄이의 발끝이 이미지 맨 아래라 단상 윗면에 바로 선다.
// 카탈로그를 받기 전에도 시상대 높이가 바뀌지 않게 봄이 자리를 잡아 둔다.
const BomiWrapper = styled.div<{ height: number }>`
  height: ${({ height }) => height}px;

  display: flex;
  align-items: flex-end;
  justify-content: center;
`;

const Stand = styled.div<{
  standBackground: string;
  textColor: string;
  height: number;
}>`
  width: 100%;
  min-height: ${({ height }) => height}px;
  padding: 8px 4px;
  border-radius: 12px 12px 0 0;

  display: flex;
  gap: 4px;
  flex-direction: column;
  align-items: center;

  background: ${({ standBackground }) => standBackground};
  color: ${({ textColor }) => textColor};
  text-align: center;
`;

const VisuallyHidden = styled.span`
  overflow: hidden;
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  border: 0;

  white-space: nowrap;

  clip-path: inset(50%);
`;

const RankNumber = styled.span``;

const Rank = styled.span`
  font: ${({ theme }) => theme.fonts.t10Bold};
`;

const Nickname = styled.p<{ isCenter: boolean }>`
  overflow: hidden;
  max-width: 100%;

  font: ${({ isCenter, theme }) =>
    isCenter ? theme.fonts.t5Bold : theme.fonts.t4Bold};
  white-space: nowrap;

  text-overflow: ellipsis;
`;

const ValueText = styled.p`
  max-width: 100%;
  font: ${({ theme }) => theme.fonts.t3Regular};
`;
