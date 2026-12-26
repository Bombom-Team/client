import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import { MEDAL_IMAGES } from '../../constants/medal';
import type { ReadingKingRank } from '../../types/readingKing';

interface PodiumStyle {
  avatarImage: string;
  background: string;
  shadowColor: string;
}

const GOLD_STYLE: PodiumStyle = {
  avatarImage: '/assets/avif/badge_gold.avif',
  background: 'linear-gradient(165deg, #fff6d2, #ffdf7e)',
  shadowColor: 'rgb(230 160 0 / 35%)',
};

// 공동 순위면 같은 색 카드가 두 장 나온다.
const PODIUM_STYLES: Record<number, PodiumStyle> = {
  1: GOLD_STYLE,
  2: {
    avatarImage: '/assets/avif/badge_silver.avif',
    background: 'linear-gradient(165deg, #f7f9fb, #dce2ea)',
    shadowColor: 'rgb(110 125 145 / 18%)',
  },
  3: {
    avatarImage: '/assets/avif/badge_bronze.avif',
    background: 'linear-gradient(165deg, #fdf0e5, #f1c7a6)',
    shadowColor: 'rgb(190 110 60 / 20%)',
  },
};

// 시상대에 선 차례별 칸. 1등이 가운데다.
const GRID_COLUMNS: Record<number, number> = { 1: 2, 2: 1, 3: 3 };

interface PodiumCardProps {
  item: ReadingKingRank;
  // 시상대에 선 차례. 공동 순위가 있으면 rank와 다를 수 있다.
  position: number;
}

const PodiumCard = ({ item, position }: PodiumCardProps) => {
  const { t } = useTranslation();
  const { rank, nickname, podiumText } = item;
  const isCenter = position === 1;
  const { avatarImage, background, shadowColor } =
    PODIUM_STYLES[rank] ?? GOLD_STYLE;

  return (
    <Container
      isCenter={isCenter}
      column={GRID_COLUMNS[position] ?? position}
      cardBackground={background}
      shadowColor={shadowColor}
    >
      <Medal
        src={MEDAL_IMAGES[rank]}
        alt={t('ranking.readingKing.rank', { rank })}
        isCenter={isCenter}
      />
      <Avatar src={avatarImage} alt="" isCenter={isCenter} />
      <Nickname isCenter={isCenter}>{nickname}</Nickname>
      <ValueText>{podiumText}</ValueText>
    </Container>
  );
};

export default PodiumCard;

const Container = styled.li<{
  isCenter: boolean;
  column: number;
  cardBackground: string;
  shadowColor: string;
}>`
  position: relative;
  padding: ${({ isCenter }) => (isCenter ? '36px 8px 24px' : '28px 8px 16px')};
  border-radius: 20px;
  box-shadow: 0 10px 22px ${({ shadowColor }) => shadowColor};

  display: flex;
  gap: 8px;
  flex-direction: column;
  align-items: center;

  background: ${({ cardBackground }) => cardBackground};
  text-align: center;

  grid-column: ${({ column }) => column};
  grid-row: 1;
`;

/* 메달은 카드 위로 반쯤 걸친다. */
const Medal = styled.img<{ isCenter: boolean }>`
  position: absolute;
  top: ${({ isCenter }) => (isCenter ? '-20px' : '-16px')};
  left: 50%;
  width: ${({ isCenter }) => (isCenter ? '40px' : '32px')};
  height: ${({ isCenter }) => (isCenter ? '40px' : '32px')};

  transform: translateX(-50%);
`;

const Avatar = styled.img<{ isCenter: boolean }>`
  width: ${({ isCenter }) => (isCenter ? '72px' : '56px')};
  height: ${({ isCenter }) => (isCenter ? '72px' : '56px')};
  border: 3px solid ${({ theme }) => theme.colors.white};
  border-radius: 50%;

  object-fit: cover;
`;

const Nickname = styled.p<{ isCenter: boolean }>`
  overflow: hidden;
  max-width: 100%;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ isCenter, theme }) =>
    isCenter ? theme.fonts.t5Bold : theme.fonts.t4Bold};
  white-space: nowrap;

  text-overflow: ellipsis;
`;

const ValueText = styled.p`
  max-width: 100%;
  padding: 2px 8px;
  border-radius: 12px;

  background: ${({ theme }) => `${theme.colors.white}B3`};
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Bold};
`;
